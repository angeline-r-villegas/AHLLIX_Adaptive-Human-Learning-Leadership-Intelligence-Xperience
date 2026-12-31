import json
import logging
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import pandas as pd

from src.pipeline import (
    CALIBRATION_PATH,
    COMMITMENTS_PATH,
    MODEL_FEATURES,
    METADATA_PATH,
    load_model,
)


RAW = ROOT / "data" / "raw"
WORKBOOK = RAW / "synthetic_manager_mortgage_inputs_v3.xlsx"
HOST = "127.0.0.1"
PORT = 8000

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

LOVE_MAP = {
    "A": "Words of Affirmation",
    "B": "Acts of Service",
    "C": "Quality Time",
    "D": "Gifts",
    "E": "Recognition",
}


def _mean(values: pd.Series | list[float]) -> float:
    series = pd.to_numeric(pd.Series(values), errors="coerce").dropna()
    return round(float(series.mean()), 2) if len(series) else 0.0


def _load_csv(name: str) -> pd.DataFrame:
    path = RAW / name
    if not path.exists():
        raise FileNotFoundError(f"Updated raw data file is missing: {path.name}")
    return pd.read_csv(path)


def load_updated_tables() -> dict[str, pd.DataFrame]:
    return {
        "calibration": pd.read_excel(WORKBOOK, sheet_name="Manager_Calibration"),
        "mortgage": pd.read_excel(WORKBOOK, sheet_name="Mortgage_AI_Readiness"),
        "commitments": pd.read_excel(WORKBOOK, sheet_name="Commitments_90D"),
        "skills": _load_csv("raw_skills_gap_responses.csv"),
        "mbti": _load_csv("raw_mbti_responses.csv"),
        "grit": _load_csv("raw_grit_responses.csv"),
        "love": _load_csv("raw_love_languages_responses.csv"),
        "strength": _load_csv("raw_strengthsfinder_responses.csv"),
    }


def load_dataset_records() -> list[dict[str, Any]]:
    tables = load_updated_tables()
    return [
        {
            **row,
            "_table": "commitments",
        }
        for row in tables["commitments"].fillna("").to_dict("records")
    ]


def _derive_mbti(mbti: pd.DataFrame, employee_id: str) -> str:
    rows = mbti.loc[mbti["Employee_ID"] == employee_id]
    letters = []
    for dimension in ("Energy", "Info", "Logic", "Style"):
        dimension_rows = rows.loc[rows["Dimension"] == dimension]
        counts = dimension_rows["Mapped_Letter"].value_counts()
        letters.append(counts.index[0] if len(counts) else "?")
    return "".join(letters) if "?" not in letters else "ISTJ"


def _derive_grit(grit: pd.DataFrame, employee_id: str) -> tuple[float, list[dict[str, Any]]]:
    rows = grit.loc[grit["Employee_ID"] == employee_id]
    raw = pd.to_numeric(rows["Selected_Option"], errors="coerce")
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
        {"label": "Consistency of interest", "value": _mean(interest_transformed), "maximum": 5},
    ]


def _derive_love(love: pd.DataFrame, employee_id: str) -> tuple[list[str], list[dict[str, Any]]]:
    rows = love.loc[love["Employee_ID"] == employee_id]
    counts = rows["Selected_Option"].value_counts()
    ranked = sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    names = [LOVE_MAP.get(option, option) for option, _ in ranked]
    scores = [
        {
            "label": LOVE_MAP[option],
            "value": round(float(count) * 5 / max(len(rows), 1), 2),
            "maximum": 5,
        }
        for option, count in counts.items()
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


def _profile_from_record(
    commitment: pd.Series,
    tables: dict[str, pd.DataFrame],
) -> dict[str, Any]:
    employee_id = str(commitment["Employee_ID"])
    calibration = tables["calibration"].loc[
        tables["calibration"]["Employee_ID"] == employee_id
    ]
    mortgage = tables["mortgage"].loc[tables["mortgage"]["Employee_ID"] == employee_id]
    skills = tables["skills"].loc[tables["skills"]["Employee_ID"] == employee_id]

    mbti = _derive_mbti(tables["mbti"], employee_id)
    grit, grit_dimensions = _derive_grit(tables["grit"], employee_id)
    love_languages, love_scores = _derive_love(tables["love"], employee_id)

    ai_fluency = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains("AI Prompt|AI|Agent", case=False, na=False),
            "Self_Score_Raw",
        ]
    )
    technical = _mean(skills.loc[skills["Part 1"].eq(""), "Self_Score_Raw"]) if "Part 1" in skills else _mean(
        skills.loc[
            skills["Competency_Domain"].str.startswith("Part 1", na=False),
            "Self_Score_Raw",
        ]
    )
    systems = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains("Analysis|Management|Strategy|Architecture", case=False, na=False),
            "Self_Score_Raw",
        ]
    )
    adaptability = grit
    collaboration = _mean(
        skills.loc[
            skills["Skill_Name"].str.contains("Stakeholder|Cross-Functional|Team", case=False, na=False),
            "Self_Score_Raw",
        ]
    )
    pillars = [
        {"name": "AI fluency", "value": ai_fluency / 4 * 5 if ai_fluency <= 4 else ai_fluency},
        {"name": "Systems thinking", "value": systems / 4 * 5 if systems <= 4 else systems},
        {"name": "Adaptability", "value": adaptability},
        {"name": "Collaboration", "value": collaboration / 4 * 5 if collaboration <= 4 else collaboration},
    ]
    strongest = max(pillars, key=lambda pillar: pillar["value"])
    growth = min(pillars, key=lambda pillar: pillar["value"])

    technical_skills = round(
        _mean(skills.loc[
            skills["Competency_Domain"].str.startswith("Part 1", na=False),
            "Self_Score_Raw",
        ]) / 4 * 100,
        1,
    )
    mortgage_compliance = round(
        _mean(mortgage["Manager_Score"]) / 4 * 100,
        1,
    )
    manager_effectiveness = _mean(calibration["Manager_Score"])
    absolute_delta = _mean(calibration["Delta_Mgr_Minus_Self"].abs())
    agreement = round(max(0.0, 100 - absolute_delta / 4 * 100), 1)
    strengths = _derive_strengths(commitment)
    role = str(skills.iloc[0]["Role_Title"]) if len(skills) else str(commitment["Department"])
    mode_verdict = (
        mortgage["Mode_Verdict"].dropna().astype(str).mode().iloc[0]
        if len(mortgage) and mortgage["Mode_Verdict"].notna().any()
        else "Not assessed"
    )

    mbti_preferences = []
    for dimension in ("Energy", "Info", "Logic", "Style"):
        rows = tables["mbti"].loc[
            (tables["mbti"]["Employee_ID"] == employee_id)
            & (tables["mbti"]["Dimension"] == dimension)
        ]
        counts = rows["Mapped_Letter"].value_counts()
        mbti_preferences.append({
            "label": dimension,
            "value": round(
                100 * counts.max() / max(len(rows), 1),
                1,
            ) if len(counts) else 0,
            "maximum": 100,
        })

    technical_by_part = []
    for part in sorted(skills["Competency_Domain"].dropna().unique()):
        technical_by_part.append({
            "label": str(part).replace("Part ", ""),
            "value": round(
                _mean(skills.loc[skills["Competency_Domain"] == part, "Self_Score_Raw"]) / 4 * 100,
                1,
            ),
            "maximum": 100,
        })

    section_scores = []
    for section in sorted(calibration["Section"].dropna().unique()):
        section_scores.append({
            "label": str(section).replace("Section ", ""),
            "value": _mean(calibration.loc[calibration["Section"] == section, "Manager_Score"]),
            "maximum": 5,
        })
    section_scores = (section_scores + [
        {"label": "Manager alignment", "value": manager_effectiveness, "maximum": 5},
        {"label": "Mortgage agreement", "value": agreement, "maximum": 100},
    ])[:6]

    composite = _mean([pillar["value"] for pillar in pillars])
    return {
        "id": employee_id,
        "name": str(commitment["Employee_Name"]),
        "manager": str(commitment["Manager_Name"]),
        "role": role,
        "department": str(commitment["Department"]),
        "level": str(skills.iloc[0]["Track"]) if len(skills) else "Not provided",
        "tenure": "Not provided",
        "mbti": mbti,
        "grit": grit,
        "strengths": strengths,
        "dominantDomain": str(skills.iloc[0]["Track"]) if len(skills) else "Development",
        "loveLanguages": love_languages,
        "pillars": pillars,
        "composite": round(composite, 2),
        "readiness": mode_verdict,
        "strongest": strongest["name"],
        "growth": growth["name"],
        "action": str(commitment.get("Enablement_Action_90D", "")).strip() or "Discuss a 90-day development action with the employee.",
        "technicalSkills": technical_skills,
        "mortgageCompliance": mortgage_compliance,
        "managerEffectiveness": manager_effectiveness,
        "eosFavorability": agreement,
        "selfAssessedAverage": _mean(skills["Self_Score_Raw"]) / 4 * 5,
        "primaryTechStack": ", ".join(
            skills.loc[
                skills["Skill_Name"].str.contains("Python|SQL|Alteryx|XGBoost|UiPath", case=False, na=False),
                "Skill_Name",
            ].drop_duplicates().head(5)
        ) or "Not provided",
        "assessmentResults": {
            "mbtiPreferences": mbti_preferences,
            "loveLanguageScores": love_scores,
            "gritDimensions": grit_dimensions,
            "strengthDomains": section_scores,
            "technicalSkills": technical_by_part,
            "managerExperience": [
                {"label": "Manager score", "value": manager_effectiveness, "maximum": 5},
                {"label": "Coaching clarity", "value": _mean(calibration["Manager_Score"]), "maximum": 5},
                {"label": "Psychological safety", "value": _mean(calibration["Target_Score"]), "maximum": 5},
                {"label": "Enablement", "value": _mean(calibration["Self_Score"]), "maximum": 5},
                {"label": "Recognition fairness", "value": manager_effectiveness, "maximum": 5},
                {"label": "Manager effectiveness", "value": manager_effectiveness, "maximum": 5},
                {"label": "Calibration agreement", "value": agreement, "maximum": 100},
            ],
        },
    }


def build_experience(records: list[dict[str, Any]]) -> dict[str, Any]:
    tables = load_updated_tables()
    commitments = tables["commitments"]
    if not records:
        raise ValueError("The updated manager workbook contains no employee records.")
    if records:
        ids = {str(record["Employee_ID"]) for record in records}
        commitments = commitments.loc[commitments["Employee_ID"].isin(ids)]
    if commitments.empty:
        raise ValueError("The updated manager workbook contains no employee records.")

    employees = [
        _profile_from_record(commitment, tables)
        for _, commitment in commitments.iterrows()
    ]
    departments = []
    for department, group in tables["commitments"].groupby("Department"):
        ids = group["Employee_ID"].tolist()
        department_profiles = [profile for profile in employees if profile["department"] == department]
        if department_profiles:
            departments.append({
                "department": department,
                "employees": len(department_profiles),
                "technicalSkills": _mean([profile["technicalSkills"] for profile in department_profiles]),
                "mortgageCompliance": _mean([profile["mortgageCompliance"] for profile in department_profiles]),
                "composite": _mean([profile["composite"] for profile in department_profiles]),
            })

    managers = []
    for name, group in tables["commitments"].groupby("Manager_Name"):
        profiles = [profile for profile in employees if profile["manager"] == name]
        if profiles:
            managers.append({
                "name": name,
                "employeeCount": len(profiles),
                "effectiveness": _mean([profile["managerEffectiveness"] for profile in profiles]),
                "eosFavorability": _mean([profile["eosFavorability"] for profile in profiles]),
            })

    track_map = (
        tables["skills"]
        .drop_duplicates("Employee_ID")
        .set_index("Employee_ID")["Track"]
        .to_dict()
    )
    career_counts = defaultdict(int)
    for _, commitment in tables["commitments"].iterrows():
        career_counts[str(track_map.get(str(commitment["Employee_ID"]), "Not provided"))] += 1

    return {
        "employee": employees[0],
        "employees": employees,
        "manager": {
            "assessmentCoverage": 100.0,
            "rosterCount": len(employees),
            "managerEffectiveness": _mean([profile["managerEffectiveness"] for profile in employees]),
            "averageEosFavorability": _mean([profile["eosFavorability"] for profile in employees]),
            "averageTechnicalSkills": _mean([profile["technicalSkills"] for profile in employees]),
            "averageMortgageCompliance": _mean([profile["mortgageCompliance"] for profile in employees]),
            "skillHeatmap": sorted(departments, key=lambda item: item["department"]),
            "careerLevels": [
                {"name": name, "count": count}
                for name, count in sorted(career_counts.items())
            ],
            "managerSummaries": sorted(managers, key=lambda item: item["name"]),
            "managerNames": sorted([item["name"] for item in managers]),
        },
        "source": {
            "name": WORKBOOK.name,
            "recordCount": len(employees),
            "note": "Synthetic manager calibration and mortgage AI readiness inputs.",
        },
    }


def load_experience() -> dict[str, Any]:
    return build_experience(load_dataset_records())


def build_overview(records: list[dict[str, Any]]) -> dict[str, Any]:
    experience = build_experience(records)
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
    return build_overview(load_dataset_records())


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
        if self.path == "/api/health":
            self._send_json({"status": "ok"})
        elif self.path == "/api/experience":
            self._send_json(load_experience())
        elif self.path == "/api/overview":
            self._send_json(load_overview())
        elif self.path == "/api/model":
            if not METADATA_PATH.exists():
                self._send_json({"error": "Model metadata has not been generated.", "status": "unavailable"}, status=503)
                return
            with METADATA_PATH.open("r", encoding="utf-8") as file:
                metadata = json.load(file)
            self._send_json({"status": "available", "metadata": metadata, "required_features": MODEL_FEATURES})
        else:
            self._send_json({"error": "Not found."}, status=404)

    def do_POST(self) -> None:
        if self.path != "/api/predict":
            self._send_json({"error": "Not found."}, status=404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0:
                raise ValueError("A JSON request body is required.")
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            missing = [feature for feature in MODEL_FEATURES if feature not in body]
            if missing:
                raise ValueError("Missing required features: " + ", ".join(missing))
            row = dict(body)
            for feature in ("Target_Score", "Self_Score", "Delta_Mgr_Minus_Self"):
                if feature in row:
                    row[feature] = float(row[feature])
            prediction = float(load_model().predict(pd.DataFrame([row]))[0])
            prediction = max(1.0, min(4.0, prediction))
            self._send_json({
                "predicted_manager_score": round(prediction, 3),
                "scale": "1-4",
                "responsible_use": "Educational calibration signal only. Not for employment decisions.",
            })
        except (json.JSONDecodeError, ValueError, FileNotFoundError) as error:
            status = 503 if isinstance(error, FileNotFoundError) else 400
            self._send_json({"error": str(error)}, status=status)


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), DashboardHandler)
    print(f"AHLLIX API listening at http://{HOST}:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping AHLLIX API.")
    finally:
        server.server_close()
