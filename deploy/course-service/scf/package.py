"""Build the native Tencent SCF Web Function ZIP, including Unix file modes."""

import argparse
import stat
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


HERE = Path(__file__).resolve().parent


def package(output: Path) -> None:
    if output.suffix.lower() != ".zip":
        raise ValueError("The output filename must end in .zip")
    output.parent.mkdir(parents=True, exist_ok=True)
    files = [HERE / "scf_bootstrap", HERE.parent / "serve.mjs", HERE.parent / "worker.mjs"]
    with ZipFile(output, "w") as archive:
        for source in files:
            mode = 0o755 if source.name == "scf_bootstrap" else 0o644
            content = source.read_bytes().replace(b"\r\n", b"\n")
            entry = ZipInfo(source.name)
            entry.create_system = 3
            entry.external_attr = (stat.S_IFREG | mode) << 16
            archive.writestr(entry, content, compress_type=ZIP_DEFLATED)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    try:
        package(args.out)
    except ValueError as error:
        parser.error(str(error))
