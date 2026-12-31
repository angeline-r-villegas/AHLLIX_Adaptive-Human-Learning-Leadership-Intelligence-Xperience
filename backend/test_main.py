import unittest

import pandas as pd

from backend.main import (
    build_experience,
    build_overview,
    load_dataset_records,
    load_experience,
)
from src.pipeline import MODEL_FEATURES, load_model


class UpdatedDataTests(unittest.TestCase):
    def test_loads_updated_manager_records(self) -> None:
        records = load_dataset_records()
        self.assertEqual(len(records), 12)
        self.assertEqual(records[0]["Employee_ID"], "EMP-001")
        self.assertIn("Top_Strengths_Signals", records[0])

    def test_builds_employee_profiles_and_manager_directory(self) -> None:
        experience = build_experience(load_dataset_records())
        self.assertEqual(len(experience["employees"]), 12)
        self.assertEqual(experience["employee"]["id"], "EMP-001")
        self.assertEqual(experience["employee"]["manager"], "Rafael Santos")
        self.assertEqual(experience["manager"]["rosterCount"], 12)
        self.assertEqual(len(experience["manager"]["managerNames"]), 3)
        self.assertEqual(len(experience["employee"]["strengths"]), 2)
        self.assertEqual(len(experience["employee"]["pillars"]), 4)
        self.assertIn("mbtiPreferences", experience["employee"]["assessmentResults"])
        self.assertTrue(experience["source"]["recordCount"] == 12)

    def test_build_overview_aggregates_updated_data(self) -> None:
        overview = build_overview(load_dataset_records())
        self.assertEqual(overview["summary"]["employeeCount"], 12)
        self.assertEqual(overview["summary"]["managerCount"], 3)
        self.assertGreater(overview["summary"]["departmentCount"], 0)
        self.assertEqual(len(overview["departments"]), overview["summary"]["departmentCount"])

    def test_rejects_empty_dataset(self) -> None:
        with self.assertRaisesRegex(ValueError, "no employee records"):
            build_experience([])

    def test_saved_model_accepts_documented_schema(self) -> None:
        model = load_model()
        row = {
            "Target_Score": 3,
            "Self_Score": 2,
            "Section": "Section A: Technical & Engineering",
            "Competency": "SQL & Data Literacy",
            "Track": "Developer",
            "Department": "Engineering & Data",
        }
        prediction = float(model.predict(pd.DataFrame([row]))[0])
        self.assertEqual(set(row), set(MODEL_FEATURES))
        self.assertGreaterEqual(prediction, 1)
        self.assertLessEqual(prediction, 4)

    def test_live_experience_uses_all_updated_records(self) -> None:
        experience = load_experience()
        self.assertEqual(len(experience["employees"]), 12)
        self.assertEqual(experience["manager"]["rosterCount"], 12)
        self.assertEqual(len(experience["manager"]["managerNames"]), 3)
        self.assertEqual(experience["manager"]["assessmentCoverage"], 100)


if __name__ == "__main__":
    unittest.main()
