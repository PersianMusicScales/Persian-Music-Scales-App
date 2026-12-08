"""Isolate the request-path policy without scientific Python dependencies."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from upload_paths import upload_filename

class UploadNames(unittest.TestCase):
    def test_allowed_names(self):
        for ext in (".flac", ".wav", ".mp3", ".m4a", ".aac", ".ogg", ".aiff", ".aif", ".opus"):
            self.assertEqual(upload_filename(ext), "input" + ext)
    def test_rejects_unexpected_suffixes(self):
        for ext in ("", ".exe", "../outside.wav", ".wav/../bad", ".wav\n"):
            with self.assertRaises(ValueError):
                upload_filename(ext)

if __name__ == "__main__":
    unittest.main()
