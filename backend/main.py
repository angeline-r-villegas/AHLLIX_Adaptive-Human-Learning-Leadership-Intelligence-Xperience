import json
import logging
import os
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from typing import Any

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.pipeline import (
    DATASET_PATH,
    RAW_DATA_PATH,
    load_employees,
    load_model_analytics,
)


HOST = os.environ.get("AHLLIX_HOST", "127.0.0.1")
PORT = 8000

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
LOVE_MAP = {
    "A": "Words of Affirmation",
    "B": "Acts of Service",
    "C": "Quality Time",
    "D": "Gifts",
    "E": "Recognition",
}


def _mean(values: pd.Series | list[Any]) -> float:
    series = pd.to_numeric(pd.Series(values), errors="coerce").dropna()
    return round(float(series.mean()), 2) if len(series) else 0.0


def _load_csv(name: str) -> pd.DataFrame:
    path = RAW_DATA_PATH / name
    if not path.exists():
        raise FileNotFoundError(f"Updated raw data file is missing: {path.name}")
    return pd.read_csv(path)


@lru_cache(maxsize=1)
def load_updated_tables() -> dict[str, pd.DataFrame]:
    workbook = DATASET_PATH
    if not workbook.exists():
        raise FileNotFoundError(f"Updated workbook is missing: {workbook.name}")
    with pd.ExcelFile(workbook, engine="openpyxl") as xls:
        calibration = pd.read_excel(xls, sheet_name="Manager_Calibration")
        mortgage = pd.read_excel(xls, sheet_name="Mortgage_AI_Readiness")
        commitments = pd.read_excel(xls, sheet_name="Commitments_90D")
    return {
        "cohort": _load_csv("cohort_audit_and_labels-v4.csv"),
        "calibration": calibration,
        "mortgage": mortgage,
        "commitments": commitments,
        "skills": _load_csv("raw_skills_gap_responses-v4.csv"),
        "mbti": _load_csv("raw_mbti_responses-v4.csv"),
        "grit": _load_csv("raw_grit_responses-v4.csv"),
        "love": _load_csv("raw_love_languages_responses-v4.csv"),
        "strength": _load_csv("raw_strengthsfinder_responses-v4.csv"),
    }


def load_dataset_records() -> list[dict[str, Any]]:
    commitments = load_employees()
    records: list[dict[str, Any]] = []
    for row in commitments.fillna("").to_dict("records"):
        record = {str(key): value for key, value in row.items()}
        record["_table"] = "commitments"
        records.append(record)
    return records


def _group_tables_by_employee(
    tables: dict[str, pd.DataFrame],
) -> dict[str, dict[str, pd.DataFrame]]:
    return {
        name: {
            str(employee_id): group
            for employee_id, group in table.groupby("Employee_ID", sort=False)
        }
        for name, table in tables.items()
    }


def load_profile(employee_id: str) -> dict[str, Any] | None:
    tables = load_updated_tables()
    matches = tables["commitments"].loc[
        tables["commitments"]["Employee_ID"].astype(str) == employee_id
    ]
    if matches.empty:
        return None
    employee_tables = _group_tables_by_employee(tables)
    return _profile_from_record(matches.iloc[0], tables, employee_tables)


def _derive_mbti(rows: pd.DataFrame) -> str:
    letters = []
    for dimension in ("Energy", "Info", "Logic", "Style"):
        dimension_rows = rows.loc[rows["Dimension"] == dimension]
        counts = dimension_rows["Mapped_Letter"].value_counts()
        letters.append(str(counts.index[0]) if len(counts) else "?")
    return "".join(letters) if "?" not in letters else "Not provided"


def _derive_grit(rows: pd.DataFrame) -> tuple[float, list[dict[str, Any]]]:
    perseverance = pd.to_numeric(
        rows.loc[rows["Dimension"] == "Perseverance", "Selected_Option"],
        errors="coerce",
    )
    interest = pd.to_numeric(
        rows.loc[rows["Dimension"] == "Interest_Reverse", "Selected_Option"],
        errors="coerce",
    )
    interest_transformed = 6 - interest
    overall = pd.concat([perseverance, interest_transformed]).dropna()
    return _mean(overall), [
        {"label": "Perseverance", "value": _mean(perseverance), "maximum": 5},
        {
            "label": "Consistency of interest",
            "value": _mean(interest_transformed),
            "maximum": 5,
        },
    ]


def _derive_love(rows: pd.DataFrame) -> tuple[list[str], list[dict[str, Any]]]:
    counts = rows["Selected_Option"].astype(str).value_counts()
    ranked = sorted(
        ((str(option), int(count)) for option, count in counts.items()),
        key=lambda item: (-item[1], item[0]),
    )
    names = [LOVE_MAP.get(option, option) for option, _ in ranked]
    scores = [
        {
            "label": LOVE_MAP.get(option, option),
            "value": round(float(count) * 5 / max(len(rows), 1), 2),
            "maximum": 5,
        }
        for option, count in ranked
    ]
    return (names or ["Not provided"], scores)


def _derive_strengths(commitment: pd.Series) -> list[str]:
    text = str(commitment.get("Top_Strengths_Signals", "")).strip()
    if not text:
        return ["Not provided"]
    for separator in (" | ", "; ", " / "):
        if separator in text:
            return [item.strip() for item in text.split(separator) if item.strip()]
    if "&" in text:
        return [item.strip() for item in text.split("&") if item.strip()]
    if "," in text:
        return [item.strip() for item in text.split(",") if item.strip()]
    return [text]


def _score_out_of_five(value: float) -> float:
    return round(max(0.0, min(5.0, value / 4 * 5)), 2)


def _profile_from_record(
    commitment: pd.Series,
    tables: dict[str, pd.DataFrame],
    employee_tables: dict[str, dict[str, pd.DataFrame]],
) -> dict[str, Any]:
    employee_id = str(commitment["Employee_ID"])
    empty_tables = {name: table.iloc[0:0] for name, table in tables.items()}
    employee_data = {
        name: employee_tables[name].get(employee_id, empty_tables[name])
        for name in tables
    }
    cohort_matches = employee_data["cohort"]
    if cohort_matches.empty:
        raise ValueError(f"Employee {employee_id} is missing from the v4 cohort table.")
    cohort = cohort_matches.iloc[0]

    calibration = employee_data["calibration"]
    mortgage = employee_data["mortgage"]
    skills = employee_data["skills"]

    mbti = _derive_mbti(employee_data["mbti"])
    grit, grit_dimensions = _derive_grit(employee_data["grit"])
    love_languages, love_scores = _derive_love(employee_data["love"])
    ai_fluency = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains(
                "AI Prompt|AI|Agent", case=False, na=False
            ),
            "Self_Score_Raw",
        ]
    )
    systems_thinking = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains(
                "Analysis|Management|Strategy|Architecture",
                case=False,
                na=False,
            ),
            "Self_Score_Raw",
        ]
    )
    collaboration = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains(
                "Stakeholder|Cross-Functional|Team", case=False, na=False
            ),
            "Self_Score_Raw",
        ]
    )
    pillars = [
        {"name": "AI fluency", "value": _score_out_of_five(ai_fluency)},
        {"name": "Systems thinking", "value": _score_out_of_five(systems_thinking)},
        {"name": "Adaptability", "value": grit},
        {"name": "Collaboration", "value": _score_out_of_five(collaboration)},
    ]
    strongest = max(pillars, key=lambda pillar: pillar["value"])
    growth = min(pillars, key=lambda pillar: pillar["value"])

    technical_rows = skills.loc[
        skills["Competency_Domain"].str.startswith("Part 1", na=False),
        "Self_Score_Raw",
    ]
    technical_skills = round(_mean(technical_rows) / 4 * 100, 1)
    mortgage_compliance = round(_mean(mortgage["Manager_Score"]) / 4 * 100, 1)
    manager_effectiveness = _mean(calibration["Manager_Score"])
    absolute_delta = _mean(calibration["Delta_Mgr_Minus_Self"].abs())
    agreement = round(max(0.0, 100 - absolute_delta / 4 * 100), 1)
    strengths = _derive_strengths(commitment)
    role = str(skills.iloc[0]["Role_Title"]) if len(skills) else "Not provided"
    mode_verdict = (
        mortgage["Mode_Verdict"].dropna().astype(str).mode().iloc[0]
        if len(mortgage) and mortgage["Mode_Verdict"].notna().any()
        else "Not assessed"
    )

    mbti_preferences = []
    for dimension in ("Energy", "Info", "Logic", "Style"):
        rows = employee_data["mbti"].loc[
            employee_data["mbti"]["Dimension"] == dimension
        ]
        counts = rows["Mapped_Letter"].value_counts()
        mbti_preferences.append({
            "label": dimension,
            "value": round(100 * counts.max() / max(len(rows), 1), 1)
            if len(counts)
            else 0,
            "maximum": 100,
        })

    technical_by_part = []
    for part in sorted(skills["Competency_Domain"].dropna().unique()):
        part_scores = skills.loc[
            skills["Competency_Domain"] == part, "Self_Score_Raw"
        ]
        technical_by_part.append({
            "label": str(part).replace("Part ", ""),
            "value": round(_mean(part_scores) / 4 * 100, 1),
            "maximum": 100,
        })

    section_scores = []
    for section in sorted(calibration["Section"].dropna().unique()):
        section_scores.append({
            "label": str(section).replace("Section ", ""),
            "value": _mean(
                calibration.loc[
                    calibration["Section"] == section, "Manager_Score"
                ]
            ),
            "maximum": 4,
        })
    manager_experience = [
        *section_scores,
        {
            "label": "Overall manager rating",
            "value": manager_effectiveness,
            "maximum": 4,
        },
        {"label": "Calibration agreement", "value": agreement, "maximum": 100},
    ]

    composite = _mean([pillar["value"] for pillar in pillars])
    return {
        "id": employee_id,
        "name": str(commitment["Employee_Name"]),
        "manager": str(commitment["Manager_Name"]),
        "role": role,
        "department": str(commitment["Department"]),
        "industry": str(cohort["Industry_Segment"]),
        "region": str(cohort["Region_Hub"]),
        "level": str(cohort["Job_Grade"]),
        "tenure": str(cohort["Tenure_Band"]),
        "mbti": mbti,
        "grit": grit,
        "strengths": strengths,
        "dominantDomain": str(skills.iloc[0]["Track"]) if len(skills) else "Development",
        "loveLanguages": love_languages,
        "pillars": pillars,
        "composite": composite,
        "readiness": mode_verdict,
        "strongest": strongest["name"],
        "growth": growth["name"],
        "action": str(commitment.get("Enablement_Action_90D", "")).strip()
        or "Discuss a 90-day development action with the employee.",
        "technicalSkills": technical_skills,
        "mortgageCompliance": mortgage_compliance,
        "managerEffectiveness": manager_effectiveness,
        "eosFavorability": agreement,
        "selfAssessedAverage": _mean(skills["Self_Score_Raw"]),
        "primaryTechStack": ", ".join(
            skills.loc[
                skills["Skill_Name"].str.contains(
                    "Python|SQL|Alteryx|XGBoost|UiPath",
                    case=False,
                    na=False,
                ),
                "Skill_Name",
            ].drop_duplicates().head(5)
        )
        or "Not provided",
        "assessmentResults": {
            "mbtiPreferences": mbti_preferences,
            "loveLanguageScores": love_scores,
            "gritDimensions": grit_dimensions,
            "technicalSkills": technical_by_part,
            "managerExperience": manager_experience,
        },
    }


def build_experience(
    records: list[dict[str, Any]],
    tables: dict[str, pd.DataFrame] | None = None,
) -> dict[str, Any]:
    if tables is None:
        tables = load_updated_tables()
    if not records:
        raise ValueError("The updated v4 cohort contains no employee records.")
    employee_ids = {str(record["Employee_ID"]) for record in records}
    tables = {
        name: table.loc[table["Employee_ID"].astype(str).isin(employee_ids)]
        for name, table in tables.items()
    }
    employee_tables = _group_tables_by_employee(tables)
    commitments = tables["commitments"]
    commitments = commitments.loc[
        commitments["Employee_ID"].astype(str).isin(employee_ids)
    ]
    if commitments.empty:
        raise ValueError("The updated v4 cohort contains no employee records.")

    employee = _profile_from_record(
        commitments.iloc[0],
        tables,
        employee_tables,
    )
    skill_directory = (
        tables["skills"]
        .groupby("Employee_ID", as_index=False)
        .agg(
            role=("Role_Title", "first"),
            track=("Track", "first"),
        )
    )
    directory = commitments.merge(
        tables["cohort"][["Employee_ID", "Job_Grade", "Tenure_Band"]],
        on="Employee_ID",
        how="left",
    ).merge(skill_directory, on="Employee_ID", how="left")
    employees = [
        {
            "id": str(row["Employee_ID"]),
            "name": str(row["Employee_Name"]),
            "manager": str(row["Manager_Name"]),
            "role": str(row["role"]),
            "department": str(row["Department"]),
            "level": str(row["Job_Grade"]),
            "tenure": str(row["Tenure_Band"]),
            "dominantDomain": str(row["track"]),
        }
        for row in directory.to_dict("records")
    ]

    calibration = tables["calibration"].copy()
    calibration["Absolute_Delta"] = calibration["Delta_Mgr_Minus_Self"].abs()
    departments = []
    for department in sorted(commitments["Department"].dropna().unique()):
        technical_rows = tables["skills"].loc[
            (tables["skills"]["Department"] == department)
            & tables["skills"]["Competency_Domain"].str.startswith(
                "Part 1", na=False
            ),
            "Self_Score_Raw",
        ]
        mortgage_rows = tables["mortgage"].loc[
            tables["mortgage"]["Department"] == department,
            "Manager_Score",
        ]
        department_count = int(
            commitments.loc[commitments["Department"] == department, "Employee_ID"]
            .nunique()
        )
        departments.append({
            "department": str(department),
            "employees": department_count,
            "technicalSkills": round(_mean(technical_rows) / 4 * 100, 1),
            "mortgageCompliance": round(_mean(mortgage_rows) / 4 * 100, 1),
        })

    managers = []
    for name in sorted(commitments["Manager_Name"].dropna().unique()):
        manager_calibration = calibration.loc[
            calibration["Manager_Name"] == name
        ]
        managers.append({
            "name": str(name),
            "employeeCount": int(
                commitments.loc[commitments["Manager_Name"] == name, "Employee_ID"]
                .nunique()
            ),
            "effectiveness": _mean(manager_calibration["Manager_Score"]),
            "eosFavorability": round(
                max(
                    0.0,
                    100
                    - _mean(manager_calibration["Absolute_Delta"]) / 4 * 100,
                ),
                1,
            ),
        })

    selected_cohort = tables["cohort"].loc[
        tables["cohort"]["Employee_ID"].astype(str).isin(employee_ids)
    ]
    career_counts = selected_cohort["Job_Grade"].value_counts().to_dict()
    required_tables = (
        "skills",
        "mbti",
        "grit",
        "strength",
        "love",
        "calibration",
        "mortgage",
        "commitments",
    )
    complete_ids = set(selected_cohort["Employee_ID"].astype(str))
    for table_name in required_tables:
        complete_ids.intersection_update(
            tables[table_name]["Employee_ID"].astype(str).unique()
        )

    manager = {
        "assessmentCoverage": round(100 * len(complete_ids) / len(commitments), 1),
        "rosterCount": len(commitments),
        "managerEffectiveness": _mean(calibration["Manager_Score"]),
        "averageEosFavorability": round(
            max(
                0.0,
                100 - _mean(calibration["Absolute_Delta"]) / 4 * 100,
            ),
            1,
        ),
        "averageTechnicalSkills": round(
            _mean(
                tables["skills"].loc[
                    tables["skills"]["Competency_Domain"].str.startswith(
                        "Part 1", na=False
                    ),
                    "Self_Score_Raw",
                ]
            )
            / 4
            * 100,
            1,
        ),
        "averageMortgageCompliance": round(
            _mean(tables["mortgage"]["Manager_Score"]) / 4 * 100,
            1,
        ),
        "skillHeatmap": departments,
        "careerLevels": [
            {"name": str(name), "count": int(count)}
            for name, count in sorted(career_counts.items())
        ],
        "managerSummaries": managers,
        "managerNames": [item["name"] for item in managers],
        "cohortSummary": {
            "industryCount": int(selected_cohort["Industry_Segment"].nunique()),
            "highReadinessLabels": int(
                pd.to_numeric(
                    selected_cohort["High_Readiness_Label"], errors="coerce"
                ).sum()
            ),
            "calibrationRiskLabels": int(
                pd.to_numeric(
                    selected_cohort["Calibration_Risk_Label"], errors="coerce"
                ).sum()
            ),
            "meanReadinessComposite": _mean(
                selected_cohort["Readiness_Composite_Score"]
            ),
        },
    }
    return {
        "employee": employee,
        "employees": employees,
        "manager": manager,
        "analytics": load_model_analytics(),
        "source": {
            "name": DATASET_PATH.name,
            "recordCount": len(employees),
            "note": "Synthetic multi-industry v4 cohort; cohort labels are research targets, not individual predictions.",
            "schemaVersion": "v4-ml-cohort",
        },
    }


def load_experience() -> dict[str, Any]:
    tables = load_updated_tables()
    commitments = tables["commitments"]
    records = [
        {"Employee_ID": employee_id}
        for employee_id in commitments["Employee_ID"].astype(str)
    ]
    return build_experience(records, tables)


def build_overview(
    records: list[dict[str, Any]],
    tables: dict[str, pd.DataFrame] | None = None,
) -> dict[str, Any]:
    experience = build_experience(records, tables)
    manager = experience["manager"]
    return {
        "summary": {
            "employeeCount": manager["rosterCount"],
            "managerCount": len(manager["managerNames"]),
            "departmentCount": len(manager["skillHeatmap"]),
            "averageTechnicalSkills": manager["averageTechnicalSkills"],
            "averageMortgageCompliance": manager["averageMortgageCompliance"],
            "averageManagerEffectiveness": manager["managerEffectiveness"],
        },
        "departments": manager["skillHeatmap"],
        "managers": manager["managerSummaries"],
    }


def load_overview() -> dict[str, Any]:
    tables = load_updated_tables()
    commitments = tables["commitments"]
    records = [
        {"Employee_ID": employee_id}
        for employee_id in commitments["Employee_ID"].astype(str)
    ]
    return build_overview(records, tables)


class DashboardHandler(BaseHTTPRequestHandler):
    def _send_json(self, payload: dict[str, Any], status: int = 200) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path.startswith("/api/profile/"):
            employee_id = self.path.removeprefix("/api/profile/")
            if not employee_id or "/" in employee_id:
                self._send_json({"error": "A valid employee ID is required."}, 400)
                return
            profile = load_profile(employee_id)
            if profile is None:
                self._send_json({"error": "Employee not found."}, 404)
                return
            self._send_json(profile)
            return
        if self.path == "/api/health":
            self._send_json({"status": "ok"})
        elif self.path == "/api/experience":
            self._send_json(load_experience())
        elif self.path == "/api/overview":
            self._send_json(load_overview())
        elif self.path == "/api/model":
            try:
                analytics = load_model_analytics()
            except FileNotFoundError as error:
                self._send_json(
                    {"error": str(error), "status": "unavailable"}, status=503
                )
                return
            self._send_json({
                "status": "evaluation_only",
                "prediction_available": False,
                **analytics,
            })
        else:
            self._send_json({"error": "Not found."}, status=404)

    def do_POST(self) -> None:
        if self.path == "/api/predict":
            self._send_json(
                {
                    "error": (
                        "Individual predictions are not served. Notebook models "
                        "are cross-validation evaluation artifacts only."
                    ),
                    "status": "evaluation_only",
                },
                status=410,
            )
            return
        self._send_json({"error": "Not found."}, status=404)


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), DashboardHandler)
    print(f"AHLLIX API listening at http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping AHLLIX API.")
    finally:
        server.server_close()
