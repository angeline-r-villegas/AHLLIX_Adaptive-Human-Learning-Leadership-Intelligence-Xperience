import json
import uuid
from pathlib import Path
from textwrap import dedent


ROOT = Path(__file__).resolve().parents[1]


def md(text: str) -> dict:
    return {
        "cell_type": "markdown",
        "id": uuid.uuid4().hex[:8],
        "metadata": {},
        "source": dedent(text).strip().splitlines(keepends=True),
    }


def py(text: str) -> dict:
    return {
        "cell_type": "code",
        "execution_count": None,
        "id": uuid.uuid4().hex[:8],
        "metadata": {},
        "outputs": [],
        "source": dedent(text).strip().splitlines(keepends=True),
    }


def save(name: str, cells: list[dict]) -> None:
    notebook = {
        "cells": cells,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }
    (ROOT / "notebooks" / name).write_text(
        json.dumps(notebook, indent=1, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


save(
    "01_data_enrichment_eda.ipynb",
    [
        md("""
        # 01 - Updated Data Collection, Preprocessing, and EDA

        **Domain:** banking employee experience and mortgage/AI talent development.

        This notebook uses only the updated files in `data/raw`:

        - `synthetic_manager_mortgage_inputs_v3.xlsx`
        - `raw_skills_gap_responses.csv`
        - `raw_mbti_responses.csv`
        - `raw_grit_responses.csv`
        - `raw_love_languages_responses.csv`
        - `raw_strengthsfinder_responses.csv`

        The data describes 12 synthetic employees across 3 managers. It is not validated for employment decisions.
        """),
        py("""
        from pathlib import Path
        import pandas as pd
        import numpy as np
        import matplotlib.pyplot as plt
        from sklearn.preprocessing import StandardScaler
        from sklearn.decomposition import PCA
        from sklearn.feature_selection import mutual_info_regression

        HERE = Path.cwd()
        ROOT = HERE if (HERE / "data" / "raw").exists() else HERE.parent
        RAW = ROOT / "data" / "raw"
        WORKBOOK = RAW / "synthetic_manager_mortgage_inputs_v3.xlsx"

        calibration = pd.read_excel(WORKBOOK, sheet_name="Manager_Calibration")
        mortgage = pd.read_excel(WORKBOOK, sheet_name="Mortgage_AI_Readiness")
        commitments = pd.read_excel(WORKBOOK, sheet_name="Commitments_90D")
        skills = pd.read_csv(RAW / "raw_skills_gap_responses.csv")
        mbti = pd.read_csv(RAW / "raw_mbti_responses.csv")
        grit = pd.read_csv(RAW / "raw_grit_responses.csv")
        love = pd.read_csv(RAW / "raw_love_languages_responses.csv")
        strengths = pd.read_csv(RAW / "raw_strengthsfinder_responses.csv")

        print("Employees:", calibration["Employee_ID"].nunique())
        print("Managers:", calibration["Manager_Name"].nunique())
        print("Calibration rows:", len(calibration))
        print("Mortgage readiness rows:", len(mortgage))
        """),
        md("## 1. Problem framing"),
        md("""
        **Primary task:** regression at the manager-calibration row level. Predict `Manager_Score` from target score, employee self-score, competency context, employee track, and department. The manager-minus-self delta is used only for descriptive agreement analysis because it is directly derived from the target and would leak it.

        **Metrics:** MAE and RMSE; R² for context. **Business KPI:** manager calibration consistency and learning enablement—not employee selection or performance ranking.

        **Excluded decisions:** hiring, promotion, pay, termination, role-fit verdicts, and ranking.
        """),
        md("## 2. Data quality"),
        py("""
        tables = {
            "Manager calibration": calibration,
            "Mortgage AI readiness": mortgage,
            "90-day commitments": commitments,
            "Skills gap": skills,
            "MBTI": mbti,
            "Grit": grit,
            "Love language": love,
            "StrengthsFinder": strengths,
        }
        quality = []
        for name, frame in tables.items():
            quality.append({
                "table": name,
                "rows": len(frame),
                "columns": len(frame.columns),
                "missing_cells": int(frame.isna().sum().sum()),
                "duplicate_rows": int(frame.duplicated().sum()),
            })
        display(pd.DataFrame(quality))
        """),
        md("## 3. Duplicate and range checks"),
        py("""
        print("Duplicate employee calibration rows:",
              calibration.duplicated(["Employee_ID","Section","Competency"]).sum())
        for frame, column in [
            (calibration,"Self_Score"),
            (calibration,"Manager_Score"),
            (calibration,"Target_Score"),
            (mortgage,"Self_Score"),
            (mortgage,"Manager_Score"),
            (mortgage,"Target_Score"),
            (skills,"Self_Score_Raw"),
            (skills,"Target_Score"),
        ]:
            values = pd.to_numeric(frame[column], errors="coerce")
            print(column, "range", (values.min(), values.max()), "missing", values.isna().sum())
        """),
        md("## 4. Assessment distributions"),
        py("""
        fig, axes = plt.subplots(2,2,figsize=(12,8))
        calibration["Manager_Score"].plot.hist(ax=axes[0,0],bins=8,color="#7f996d")
        axes[0,0].set_title("Manager calibration scores")
        calibration["Self_Score"].plot.hist(ax=axes[0,1],bins=8,color="#c39a78")
        axes[0,1].set_title("Self calibration scores")
        skills["Self_Score_Raw"].plot.hist(ax=axes[1,0],bins=8,color="#a394b3")
        axes[1,0].set_title("Skills gap self scores")
        mortgage["Manager_Score"].plot.hist(ax=axes[1,1],bins=8,color="#91a57d")
        axes[1,1].set_title("Mortgage AI readiness manager scores")
        plt.tight_layout()
        plt.show()
        """),
        md("## 5. Manager and employee summaries"),
        py("""
        manager_summary = calibration.groupby("Manager_Name").agg(
            employees=("Employee_ID","nunique"),
            mean_manager_score=("Manager_Score","mean"),
            mean_self_score=("Self_Score","mean"),
            mean_absolute_delta=("Delta_Mgr_Minus_Self",lambda s:s.abs().mean()),
        ).round(3)
        display(manager_summary)

        track_summary = calibration.groupby("Track").agg(
            employees=("Employee_ID","nunique"),
            mean_manager_score=("Manager_Score","mean"),
        ).round(3)
        display(track_summary)
        """),
        md("## 6. Grit, MBTI, love-language, and skill aggregation"),
        py("""
        grit_summary = grit.copy()
        grit_summary["Scored"] = np.where(
            grit_summary["Dimension"]=="Interest_Reverse",
            6-pd.to_numeric(grit_summary["Selected_Option"],errors="coerce"),
            pd.to_numeric(grit_summary["Selected_Option"],errors="coerce"),
        )
        grit_by_employee = grit_summary.groupby("Employee_ID")["Scored"].mean()
        mbti_by_employee = mbti.groupby(["Employee_ID","Dimension"])["Mapped_Letter"].agg(
            lambda s:s.value_counts().index[0]
        )
        love_by_employee = love.groupby("Employee_ID")["Selected_Option"].agg(
            lambda s:s.value_counts().index[0]
        )
        skill_by_employee = skills.groupby("Employee_ID").agg(
            mean_self_score=("Self_Score_Raw","mean"),
            mean_target_score=("Target_Score","mean"),
        )
        skill_by_employee["mean_gap"] = (
            skill_by_employee["mean_target_score"] -
            skill_by_employee["mean_self_score"]
        )
        display(pd.DataFrame({
            "grit": grit_by_employee,
            "primary_love_option": love_by_employee,
            "mean_skill_self": skill_by_employee["mean_self_score"],
        }).head(12))
        """),
        md("## 7. PCA of skills-gap assessment"),
        py("""
        pivot = skills.pivot_table(
            index="Employee_ID", columns="Skill_Name",
            values="Self_Score_Raw", aggfunc="mean",
        ).fillna(0)
        scaled = StandardScaler().fit_transform(pivot)
        pca = PCA(n_components=2,random_state=42)
        coords = pca.fit_transform(scaled)
        print("Explained variance:",pca.explained_variance_ratio_.round(4))
        plt.figure(figsize=(8,5))
        plt.scatter(coords[:,0],coords[:,1],s=60,c=range(len(coords)),cmap="viridis")
        for i,name in enumerate(pivot.index):
            plt.annotate(name,(coords[i,0],coords[i,1]),fontsize=8)
        plt.title("PCA of employee skills-gap profiles")
        plt.xlabel("PC1")
        plt.ylabel("PC2")
        plt.tight_layout()
        plt.show()
        """),
        md("## 8. Filter feature selection"),
        py("""
        encoded = pd.get_dummies(calibration[["Section","Competency","Department","Track"]] if "Track" in calibration else calibration[["Section","Competency","Department"]],drop_first=False)
        X = pd.concat([
            calibration[["Target_Score","Self_Score"]],
            encoded,
        ],axis=1).fillna(0)
        y = pd.to_numeric(calibration["Manager_Score"],errors="coerce")
        ranking = pd.Series(
            mutual_info_regression(X,y,random_state=42),
            index=X.columns,
        ).sort_values(ascending=False).head(15)
        display(ranking.rename("mutual_information").to_frame())
        """),
        md("""
        ## EDA summary

        - The updated source contains 12 employees, 3 managers, 156 calibration rows, and 144 mortgage readiness rows.
        - Raw self/manager/target scales require range and missing-value checks.
        - Department, track, section, and competency are categorical context.
        - PCA and mutual information are descriptive, not causal or employee-ranking evidence.
        """),
    ],
)


save(
    "02_model_training_shap_fairness.ipynb",
    [
        md("""
        # 02 - Manager Calibration Model, SHAP/Fallback, and Fairness

        This notebook compares reproducible regression baselines for `Manager_Score` using the updated synthetic manager-calibration workbook.

        **Scope:** prediction of a manager calibration target at the row level. It does not infer role readiness, promotion, performance, compensation, attrition, or employment risk.
        """),
        py("""
        from pathlib import Path
        import json
        import joblib
        import numpy as np
        import pandas as pd
        import matplotlib.pyplot as plt

        from sklearn.compose import ColumnTransformer
        from sklearn.decomposition import PCA
        from sklearn.ensemble import RandomForestRegressor, ExtraTreesRegressor, GradientBoostingRegressor
        from sklearn.inspection import permutation_importance
        from sklearn.linear_model import Ridge
        from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
        from sklearn.model_selection import GroupKFold, GroupShuffleSplit, cross_validate, GridSearchCV
        from sklearn.pipeline import Pipeline
        from sklearn.preprocessing import OneHotEncoder, StandardScaler

        HERE = Path.cwd()
        ROOT = HERE if (HERE / "data" / "raw").exists() else HERE.parent
        DATA = ROOT / "data" / "raw" / "synthetic_manager_mortgage_inputs_v3.xlsx"
        df = pd.read_excel(DATA, sheet_name="Manager_Calibration")
        print("Calibration rows:",len(df),"Employees:",df["Employee_ID"].nunique())
        """),
        md("## 1. Preprocessing"),
        py("""
        numeric = ["Target_Score","Self_Score"]
        categorical = ["Section","Competency","Track","Department"]
        df = df.dropna(subset=numeric+["Manager_Score"]+categorical).copy()
        X = df[numeric+categorical]
        y = pd.to_numeric(df["Manager_Score"],errors="coerce")
        groups = df["Employee_ID"]
        split = GroupShuffleSplit(n_splits=1,test_size=0.25,random_state=42)
        train_idx,test_idx = next(split.split(X,y,groups=groups))
        X_train,X_test = X.iloc[train_idx],X.iloc[test_idx]
        y_train,y_test = y.iloc[train_idx],y.iloc[test_idx]
        train_employees=set(groups.iloc[train_idx])
        test_employees=set(groups.iloc[test_idx])
        assert train_employees.isdisjoint(test_employees)
        preprocessor = ColumnTransformer([
            ("numeric",StandardScaler(),numeric),
            ("categorical",OneHotEncoder(handle_unknown="ignore"),categorical),
        ])
        print("Train:",len(X_train),"rows /",len(train_employees),"employees")
        print("Holdout:",len(X_test),"rows /",len(test_employees),"employees")
        print("Employee overlap:",len(train_employees & test_employees))
        """),
        md("## 2. Model comparison"),
        py("""
        candidates = {
            "Ridge": (Ridge(), {"model__alpha":[0.01,0.1,1.0,10.0]}),
            "Random forest": (
                RandomForestRegressor(random_state=42,n_jobs=-1),
                {"model__n_estimators":[200,400],"model__min_samples_leaf":[1,2,4]},
            ),
            "Extra trees": (
                ExtraTreesRegressor(random_state=42,n_jobs=-1),
                {"model__n_estimators":[200,400],"model__min_samples_leaf":[1,2,4]},
            ),
            "Gradient boosting": (
                GradientBoostingRegressor(random_state=42),
                {"model__n_estimators":[100,200],"model__learning_rate":[0.03,0.1],"model__max_depth":[1,2]},
            ),
        }
        cv = GroupKFold(n_splits=min(5,len(train_employees)))
        comparison=[]
        pipelines={}
        for name, (estimator,parameters) in candidates.items():
            pipe=Pipeline([("preprocess",preprocessor),("model",estimator)])
            search=GridSearchCV(
                pipe,parameters,cv=cv,scoring="neg_root_mean_squared_error",
                n_jobs=-1,refit=True,
            )
            search.fit(X_train,y_train,groups=groups.iloc[train_idx])
            pipe=search.best_estimator_
            cv_results=cross_validate(
                pipe,X_train,y_train,groups=groups.iloc[train_idx],
                cv=cv,scoring={
                    "mae":"neg_mean_absolute_error",
                    "rmse":"neg_root_mean_squared_error",
                    "r2":"r2",
                },n_jobs=-1,
            )
            pred=pipe.predict(X_test)
            comparison.append({
                "model":name,
                "cv_mae":-cv_results["test_mae"].mean(),
                "cv_rmse":-cv_results["test_rmse"].mean(),
                "cv_r2":cv_results["test_r2"].mean(),
                "holdout_mae":mean_absolute_error(y_test,pred),
                "holdout_rmse":np.sqrt(mean_squared_error(y_test,pred)),
                "holdout_r2":r2_score(y_test,pred),
                "best_parameters":search.best_params_,
            })
            pipelines[name]=pipe
        results=pd.DataFrame(comparison).sort_values(["holdout_rmse","holdout_mae"])
        display(results.round(4))
        best_name=results.iloc[0]["model"]
        best=pipelines[best_name]
        print("Selected model:",best_name)
        """),
        md("## 3. Residuals and permutation importance"),
        py("""
        pred=best.predict(X_test)
        residual=y_test.to_numpy()-pred
        fig,axes=plt.subplots(1,2,figsize=(12,4))
        axes[0].scatter(pred,residual,alpha=.7)
        axes[0].axhline(0,color="red",lw=1)
        axes[0].set_xlabel("Predicted")
        axes[0].set_ylabel("Residual")
        axes[0].set_title("Residual plot")
        axes[1].hist(residual,bins=12,color="#9b8cab")
        axes[1].set_title("Residual distribution")
        plt.tight_layout()
        plt.show()

        perm=permutation_importance(best,X_test,y_test,n_repeats=20,random_state=42,scoring="neg_mean_absolute_error")
        display(pd.Series(perm.importances_mean,index=X_test.columns).sort_values(ascending=False).rename("MAE_increase").to_frame().round(5))
        """),
        md("## 4. SHAP with permutation fallback"),
        py("""
        shap_status="permutation_importance_only"
        try:
            import shap
            transformed=best.named_steps["preprocess"].transform(X_test)
            if hasattr(best.named_steps["model"],"feature_importances_"):
                explainer=shap.TreeExplainer(best.named_steps["model"])
                values=explainer.shap_values(transformed)
                shap.summary_plot(values,transformed,show=False)
                plt.tight_layout()
                plt.show()
                shap_status="shap_tree_summary"
            else:
                explainer=shap.Explainer(best.named_steps["model"],transformed)
                values=explainer(transformed)
                shap.summary_plot(values,transformed,show=False)
                plt.tight_layout()
                plt.show()
                shap_status="shap_linear_summary"
        except Exception as error:
            print("SHAP fallback:",type(error).__name__,error)
        print("Explainability status:",shap_status)
        """),
        md("## 5. Descriptive PCA and cluster audit"),
        py("""
        cluster_columns=["Target_Score","Self_Score","Delta_Mgr_Minus_Self"]
        cluster_df=df[cluster_columns].dropna()
        from sklearn.preprocessing import StandardScaler
        from sklearn.cluster import KMeans
        scaled=StandardScaler().fit_transform(cluster_df)
        coords=PCA(n_components=2,random_state=42).fit_transform(scaled)
        labels=KMeans(n_clusters=3,n_init=20,random_state=42).fit_predict(scaled)
        plt.scatter(coords[:,0],coords[:,1],c=labels,cmap="Set2",s=35)
        plt.title("PCA + K-Means; descriptive only")
        plt.xlabel("PC1")
        plt.ylabel("PC2")
        plt.tight_layout()
        plt.show()
        """),
        md("## 6. Available-slice audit"),
        py("""
        audit=df.loc[X_test.index].copy()
        audit["predicted"]=pred
        audit["actual"]=y_test.to_numpy()
        audit["absolute_error"]=np.abs(audit["actual"]-audit["predicted"])
        for group in ["Department","Track","Section"]:
            if group in audit:
                display(audit.groupby(group).agg(
                    records=("absolute_error","size"),
                    mean_absolute_error=("absolute_error","mean"),
                    mean_prediction=("predicted","mean"),
                ).sort_values("mean_absolute_error",ascending=False).round(4))
        """),
        md("## 7. Save reproducible artifact"),
        py("""
        model_dir=ROOT/"models"
        model_dir.mkdir(exist_ok=True)
        artifact=model_dir/"manager_calibration_baseline.joblib"
        joblib.dump(best,artifact)
        metadata={
            "artifact":artifact.name,
            "task":"regression",
            "target":"Manager_Score",
            "features":numeric+categorical,
            "selected_model":best_name,
            "random_seed":42,
            "holdout_size":len(X_test),
            "metrics":results[results["model"]==best_name].iloc[0].drop("model").to_dict(),
            "fairness_status":"protected_attributes_unavailable",
            "source":"synthetic_manager_mortgage_inputs_v3.xlsx",
        }
        (model_dir/"manager_calibration_baseline.json").write_text(
            json.dumps(metadata,indent=2),encoding="utf-8"
        )
        print("Saved:",artifact)
        display(results.round(4))
        """),
        md("""
        ## Ethical interpretation

        - No gender, race, age, disability, or socioeconomic protected attributes are available.
        - Department/track/section slices are descriptive only.
        - Any real deployment requires protected-group auditing, consent, representativeness review, human oversight, appeals, monitoring, and stop conditions.
        """),
    ],
)

print("Generated updated data notebooks.")
