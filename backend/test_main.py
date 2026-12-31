import json
import unittest
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from backend.main import (
    DashboardHandler,
    build_experience,
    build_overview,
    load_dataset_records,
    load_experience,
    load_profile,
)
from src.pipeline import load_model_analytics


class UpdatedDataTests(unittest.TestCase):
    def test_loads_v4_manager_records(self) -> None:
        records = load_dataset_records()
        self.assertEqual(len(records), 420)
        self.assertEqual(records[0]["Employee_ID"], "EMP-001")
        self.assertEqual(records[0]["Employee_Name"], "Camille Mendoza")
        self.assertEqual(records[0]["_table"], "commitments")

    def test_builds_profiles_for_updated_cohort(self) -> None:
        experience = build_experience(load_dataset_records())
        self.assertEqual(len(experience["employees"]), 420)
        self.assertEqual(experience["employee"]["id"], "EMP-001")
        self.assertEqual(experience["employee"]["manager"], "Rafael Santos")
        self.assertEqual(experience["manager"]["rosterCount"], 420)
        self.assertEqual(len(experience["manager"]["managerNames"]), 12)
        self.assertEqual(len(experience["manager"]["skillHeatmap"]), 4)
        self.assertEqual(len(experience["employee"]["pillars"]), 4)
        self.assertIn(
            "mbtiPreferences",
            experience["employee"]["assessmentResults"],
        )
        self.assertEqual(experience["source"]["schemaVersion"], "v4-ml-cohort")
        self.assertNotIn("Calibration_Risk_Label", experience["employee"])
        self.assertNotIn("High_Readiness_Label", experience["employee"])

    def test_overview_aggregates_updated_cohort(self) -> None:
        overview = build_overview(load_dataset_records())
        self.assertEqual(overview["summary"]["employeeCount"], 420)
        self.assertEqual(overview["summary"]["managerCount"], 12)
        self.assertEqual(overview["summary"]["departmentCount"], 4)
        self.assertEqual(
            len(overview["departments"]),
            overview["summary"]["departmentCount"],
        )

    def test_rejects_empty_dataset(self) -> None:
        with self.assertRaisesRegex(ValueError, "no employee records"):
            build_experience([])

    def test_loads_other_profiles_on_demand(self) -> None:
        profile = load_profile("EMP-420")
        if profile is None:
            self.fail("Expected a profile for EMP-420.")
        self.assertEqual(profile["id"], "EMP-420")
        self.assertIsNone(load_profile("EMP-999"))

    def test_model_api_is_evaluation_only_and_predict_is_retired(self) -> None:
        server = ThreadingHTTPServer(("127.0.0.1", 0), DashboardHandler)
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base_url = f"http://127.0.0.1:{server.server_port}"
        try:
            with urlopen(f"{base_url}/api/model", timeout=10) as response:
                model_payload = json.loads(response.read())
            self.assertEqual(model_payload["status"], "evaluation_only")
            self.assertFalse(model_payload["prediction_available"])

            with urlopen(
                f"{base_url}/api/profile/EMP-420",
                timeout=10,
            ) as response:
                profile = json.loads(response.read())
            self.assertEqual(profile["id"], "EMP-420")

            request = Request(
                f"{base_url}/api/predict",
                data=b"{}",
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with self.assertRaises(HTTPError) as error:
                urlopen(request, timeout=10)
            self.assertEqual(error.exception.code, 410)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=10)

    def test_serves_notebook_evaluation_artifacts_not_a_predictor(self) -> None:
        analytics = load_model_analytics()
        self.assertEqual(
            analytics["manifest"]["config"]["schema_version"],
            "v4-ml-cohort",
        )
        self.assertEqual(
            {row["Target"] for row in analytics["manifest"]["champions"]["classification"]},
            {"Calibration_Risk_Label", "High_Readiness_Label"},
        )
        self.assertEqual(
            analytics["audit"]["primary_target"],
            "Calibration_Risk_Label",
        )
        self.assertIn("flagged_groups", analytics["audit"])

    def test_live_experience_includes_aggregate_model_audit(self) -> None:
        experience = load_experience()
        self.assertEqual(experience["manager"]["rosterCount"], 420)
        self.assertEqual(
            experience["manager"]["cohortSummary"]["highReadinessLabels"],
            11,
        )
        self.assertEqual(
            experience["manager"]["cohortSummary"]["calibrationRiskLabels"],
            28,
        )
        self.assertFalse(experience["analytics"].get("prediction_available", False))


if __name__ == "__main__":
    unittest.main()
