"""Isolate the request-path policy without scientific Python dependencies."""
import ast
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
def read_function(file, name):
    tree = ast.parse((ROOT / file).read_text(encoding="utf-8"))
    node = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == name)
    namespace = {}
    exec(compile(ast.Module(body=[node], type_ignores=[]), file, "exec"), namespace)
    return namespace[name]

class UploadNames(unittest.TestCase):
    def test_allowed_names(self):
        choose = read_function("compare_server.py", "upload_filename")
        for ext in (".flac", ".wav", ".mp3", ".m4a", ".aac", ".ogg", ".aiff", ".aif", ".opus"):
            self.assertEqual(choose(ext), "input" + ext)
    def test_rejects_unexpected_suffixes(self):
        choose = read_function("compare_server.py", "upload_filename")
        for ext in ("", ".exe", "../outside.wav", ".wav/../bad", ".wav\n"):
            with self.assertRaises(ValueError):
                choose(ext)

if __name__ == "__main__":
    unittest.main()
