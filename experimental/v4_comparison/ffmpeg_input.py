"""Isolate FFmpeg file arguments from caller-provided paths.

FFmpeg runs in a private temporary directory with fixed local filenames.
No shell is involved; preserve the input's recognized audio extension.
"""
from contextlib import contextmanager
from pathlib import Path
import shutil
import tempfile


def fixed_input_name(suffix):
    match suffix:
        case ".flac": return "input.flac"
        case ".wav": return "input.wav"
        case ".mp3": return "input.mp3"
        case ".m4a": return "input.m4a"
        case ".aac": return "input.aac"
        case ".ogg": return "input.ogg"
        case ".aiff": return "input.aiff"
        case ".aif": return "input.aif"
        case ".opus": return "input.opus"
        case _: raise ValueError("Unsupported local audio extension")


@contextmanager
def staged_audio(path):
    original = Path(path).resolve(strict=True)
    if not original.is_file():
        raise ValueError("Choose a regular local audio file")
    filename = fixed_input_name(original.suffix.lower())
    with tempfile.TemporaryDirectory(prefix="v4-ffmpeg-") as directory:
        shutil.copyfile(original, Path(directory) / filename)
        yield directory, filename
