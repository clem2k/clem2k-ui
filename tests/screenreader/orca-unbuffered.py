# Runs Orca with its debug log line-buffered, so the test reads what it says as soon as it says it.
import builtins
import runpy
import sys

_open = builtins.open


def _line_buffered(file, mode="r", *args, **kwargs):
    if str(file).endswith("orca.log") and ("w" in mode or "a" in mode) and "b" not in mode:
        kwargs.pop("buffering", None)
        return _open(file, mode, 1, *args[1:], **kwargs)
    return _open(file, mode, *args, **kwargs)


builtins.open = _line_buffered
sys.argv = ["/usr/bin/orca"] + sys.argv[1:]
runpy.run_path("/usr/bin/orca", run_name="__main__")
