# ============================================================
# RESUMATE AI — tests/test_database.py
# ============================================================

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import unittest
import tempfile
from pathlib import Path


class TestDatabase(unittest.TestCase):

    def setUp(self):
        """Set up a temporary database for testing."""
        self.tmp_dir  = tempfile.mkdtemp()
        self.db_path  = Path(self.tmp_dir) / "test.db"
        # Patch the config to use temp path
        import config
        import database.db
        self._orig_db = config.DATABASE_PATH
        config.DATABASE_PATH = self.db_path
        database.db.DATABASE_PATH = self.db_path

    def tearDown(self):
        import config
        import database.db
        config.DATABASE_PATH = self._orig_db
        database.db.DATABASE_PATH = self._orig_db

    def test_init_db(self):
        from database.db import init_db
        init_db()  # Should not raise
        self.assertTrue(self.db_path.exists())

    def test_get_or_create_user(self):
        from database.db import init_db, get_or_create_user
        init_db()
        uid1 = get_or_create_user("session-abc")
        uid2 = get_or_create_user("session-abc")
        self.assertEqual(uid1, uid2)

    def test_save_and_get_resume(self):
        from database.db import init_db, get_or_create_user, save_resume, get_resume
        init_db()
        uid = get_or_create_user("session-test-resume")
        data = {"personal": {"full_name": "Test User"}, "skills": {}}
        rid  = save_resume(uid, data, title="Test Resume")
        self.assertIsNotNone(rid)
        r = get_resume(rid, uid)
        self.assertIsNotNone(r)
        self.assertEqual(r["resume_data"]["personal"]["full_name"], "Test User")

    def test_save_and_list_cover_letters(self):
        from database.db import init_db, get_or_create_user, save_cover_letter, list_cover_letters
        init_db()
        uid = get_or_create_user("session-test-cl")
        cl_data = {
            "company_name": "Google",
            "job_title": "SWE",
            "tone": "Professional",
            "content": "Dear Hiring Manager...",
        }
        cl_id = save_cover_letter(uid, cl_data)
        self.assertIsNotNone(cl_id)
        cls = list_cover_letters(uid)
        self.assertEqual(len(cls), 1)
        self.assertEqual(cls[0]["company_name"], "Google")

    def test_chat_history(self):
        from database.db import init_db, get_or_create_user, add_chat_message, get_chat_history
        init_db()
        uid = get_or_create_user("session-chat")
        add_chat_message(uid, "user", "Hello AI")
        add_chat_message(uid, "assistant", "Hello! How can I help?")
        history = get_chat_history(uid)
        self.assertEqual(len(history), 2)
        self.assertEqual(history[0]["role"], "user")

    def test_delete_resume(self):
        from database.db import (init_db, get_or_create_user,
                                  save_resume, delete_resume, list_resumes)
        init_db()
        uid = get_or_create_user("session-del")
        rid = save_resume(uid, {}, title="To Delete")
        delete_resume(rid, uid)
        resumes = list_resumes(uid)
        self.assertEqual(len(resumes), 0)


if __name__ == "__main__":
    unittest.main()
