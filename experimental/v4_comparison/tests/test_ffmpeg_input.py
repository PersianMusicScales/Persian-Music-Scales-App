"""Run with Python, NumPy and FFmpeg installed; no corpus or model required."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave
import math
import struct
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ffmpeg_input import staged_audio, workspace_path
from passages import audio_envelope, extract_passage
from v4_features import pitch_track, _pitch_track_numpy

class WorkspaceBoundary(unittest.TestCase):
    def test_only_owned_scratch_directories(self):
        with tempfile.TemporaryDirectory(prefix="v4-listening-") as inside, tempfile.TemporaryDirectory() as outside:
            good = Path(inside) / "input.wav"
            good.write_bytes(b"audio")
            bad = Path(outside) / "input.wav"
            bad.write_bytes(b"private")
            self.assertEqual(Path(workspace_path(good)), good.resolve())
            for path in (bad, Path(inside) / ".." / Path(outside).name / "input.wav"):
                with self.assertRaises(ValueError):
                    with staged_audio(path):
                        self.fail("Outside source was staged")
            link = Path(inside) / "link.wav"
            try:
                link.symlink_to(bad)
            except (OSError, NotImplementedError):
                return  # Windows accounts may lack symlink creation rights.
            with self.assertRaises(ValueError):
                with staged_audio(link):
                    self.fail("Outside symlink was followed")


@unittest.skipUnless(shutil.which("ffmpeg"), "FFmpeg is required")
class DecoderRegression(unittest.TestCase):
    def test_staged_file_matches_direct_decoder(self):
        with tempfile.TemporaryDirectory(prefix="v4-listening-") as d:
            source = Path(d) / "- test & music.wav"
            with wave.open(str(source), "wb") as w:
                w.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
                w.writeframes(b"".join(struct.pack("<h", int(5000*math.sin(2*math.pi*440*i/16000))) for i in range(48000)))
            with staged_audio(source) as (folder, filename):
                self.assertEqual(filename, "input.wav")
                self.assertEqual((Path(folder)/filename).read_bytes(), source.read_bytes())
            self.assertFalse(Path(folder).exists())
            for fmt, dtype, scale in (("s16le", "<i2", 32768.), ("f32le", "<f4", 1.)):
                raw = subprocess.check_output(["ffmpeg","-nostdin","-v","error","-protocol_whitelist","file,pipe","-i",str(source),"-t","60","-vn","-ac","1","-ar","16000","-f",fmt,"pipe:1"])
                samples = np.frombuffer(raw, dtype=dtype).astype(np.float32)/scale
                expected = _pitch_track_numpy(samples,16000)
                actual = pitch_track(source,fmt)
                for x,y in zip(actual,expected):
                    np.testing.assert_array_equal(x,y)
            levels,duration = audio_envelope(source)
            self.assertAlmostEqual(duration,3.,places=5)
            self.assertEqual(len(levels),30)
            target=Path(d)/"passage.wav"
            extract_passage(source,target,.5,2.5)
            self.assertTrue(target.is_file())
            with self.assertRaises(ValueError):
                extract_passage(source,target,float("nan"),2.5)
            with self.assertRaises(ValueError):
                pitch_track(source,"unexpected")

if __name__ == "__main__":
    unittest.main()
