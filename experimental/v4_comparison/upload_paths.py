# Select server-owned filenames; never concatenate request data into a path.
def upload_filename(suffix):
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
        case _: raise ValueError("Choose a supported audio file.")
