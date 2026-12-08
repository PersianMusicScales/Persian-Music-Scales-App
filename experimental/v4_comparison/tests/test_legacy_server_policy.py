"""Test legacy request policy without training or opening a frozen model."""
from pathlib import Path
import sys
import unittest
from unittest.mock import patch, Mock
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import radif_release as release

class LegacyServerPolicy(unittest.TestCase):
    def handler(self):
        # Capture the actual handler class without binding a socket or loading a model.
        setup = (None, None, None, None, None, [], None, None)
        with patch.object(release, "load_frozen", return_value=({}, None, setup)):
            with patch.object(release, "ThreadingHTTPServer") as server:
                release.serve(Path("."), Path("."), 8765)
                cls = server.call_args.args[1]
        handler = cls.__new__(cls)
        handler.server = SimpleNamespace(server_port=8765)
        handler.send_header = Mock()
        return handler

    def test_exact_canonical_origins_only(self):
        handler = self.handler()
        for origin in ("http://127.0.0.1:8765", "http://localhost:8765"):
            handler.headers = {"Origin": origin}
            self.assertEqual(handler.permitted_origin(), origin)
            handler.send_header.reset_mock()
            handler.send_local_cors()
            handler.send_header.assert_any_call("Access-Control-Allow-Origin", origin)
        for origin in ("http://localhost:1234", "https://localhost:8765", "http://localhost:8765/path", "http://localhost:8765\r\nX-Injected: yes", "http://localhost.example:8765", "null"):
            handler.headers = {"Origin": origin}
            self.assertIs(handler.permitted_origin(), False)
            handler.send_header.reset_mock()
            handler.send_local_cors()
            handler.send_header.assert_not_called()
        handler.headers = {}
        self.assertIsNone(handler.permitted_origin())

    def test_filename_policy(self):
        for suffix in release.EXTENSIONS:
            self.assertEqual(release.upload_filename(suffix), "input"+suffix)
        for suffix in ("", ".exe", "../outside.wav", ".wav\n"):
            with self.assertRaises(ValueError):
                release.upload_filename(suffix)

if __name__ == "__main__":
    unittest.main()
