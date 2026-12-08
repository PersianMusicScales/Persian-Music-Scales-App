"""Isolate FFmpeg file arguments from caller-provided paths.

FFmpeg runs in a private temporary directory with fixed local filenames.
No shell is involved; preserve the input's recognized audio extension.
"""
from contextlib import contextmanager
from pathlib import Path
import os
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


def workspace_path(path):
    """Accept only direct files in the server/archive's private scratch directory."""
    root = os.path.realpath(tempfile.gettempdir())
    original = os.path.realpath(os.fspath(path))
    # Resolve symlinks before the separator-aware containment test.
    if not original.startswith(root + os.sep):
        raise ValueError("Audio path is outside the temporary workspace")
    workspace = os.path.dirname(original)
    if os.path.dirname(workspace) != root or not os.path.basename(workspace).startswith(
            ("v4-listening-", "kdc-v4-")):
        raise ValueError("Audio path is outside a comparison workspace")
    return original


@contextmanager
def staged_audio(path):
    original = workspace_path(path)
    if not os.path.isfile(original):
        raise ValueError("Choose a regular local audio file")
    filename = fixed_input_name(os.path.splitext(original)[1].lower())
    with tempfile.TemporaryDirectory(prefix="v4-ffmpeg-") as directory:
        shutil.copyfile(original, Path(directory) / filename)
        yield directory, filename
