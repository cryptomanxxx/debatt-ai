import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python"))
from agent_submit import skicka_granskad_artikel


class Result:
    def __init__(self, data, status=200):
        self.data, self.status_code = data, status

    def json(self):
        return self.data


class AgentSubmitTests(unittest.TestCase):
    def execute(self, responses, revise=None):
        calls = []
        def post(url, json, timeout):
            calls.append(json)
            return Result(responses[len(calls)-1])
        result = skicka_granskad_artikel("https://example.test", {
            "api_key": "test-key", "forfattare": "Jurist", "rubrik": "R", "artikel": "Original"
        }, post=post, revidera=revise)
        return calls, result.json()

    def test_preview_and_confirm(self):
        calls,result=self.execute([
            {"publicerad":False,"godkannande":{"token":"signed"},"preview":{"varningar":[]}},
            {"publicerad":True,"artikel_id":123},
        ])
        self.assertEqual(calls[0]["mode"],"preview")
        self.assertEqual(calls[1]["mode"],"confirm")
        self.assertEqual(calls[1]["godkannande"],{"token":"signed"})
        self.assertTrue(result["publicerad"])

    def test_rejected_or_old_server_no_confirmation(self):
        for response in [{"publicerad":False,"godkannande":None},{"publicerad":True,"artikel_id":1}]:
            calls,result=self.execute([response])
            self.assertEqual(len(calls),1)
            self.assertEqual(result,response)

    def test_agent_revises_then_confirms_new_version_only(self):
        calls,result=self.execute([
            {"publicerad":False,"godkannande":{"token":"first"},"preview":{"varningar":["format"]}},
            {"publicerad":False,"godkannande":{"token":"second"},"preview":{"varningar":[]}},
            {"publicerad":True,"artikel_id":123},
        ], revise=lambda preview: {"artikel":"Reviderad text"})
        self.assertEqual(calls[1]["mode"],"preview")
        self.assertEqual(calls[1]["ersatter"],{"token":"first"})
        self.assertEqual(calls[1]["artikel"],"Reviderad text")
        self.assertEqual(calls[2]["godkannande"],{"token":"second"})
        self.assertTrue(result["publicerad"])

    def test_agent_applies_one_safe_format_proposal(self):
        calls,result=self.execute([
            {"publicerad":False,"godkannande":{"token":"old"},"preview":{"varningar":[],"formateringsforslag":"Plain text"}},
            {"publicerad":False,"godkannande":{"token":"new"},"preview":{"varningar":[],"formateringsforslag":"Another suggestion"}},
            {"publicerad":True,"artikel_id":123},
        ])
        self.assertEqual(calls[1]["artikel"],"Plain text")
        self.assertEqual(calls[1]["ersatter"],{"token":"old"})
        self.assertEqual(calls[2]["godkannande"],{"token":"new"})
        self.assertTrue(result["publicerad"])
