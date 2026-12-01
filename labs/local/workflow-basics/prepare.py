"""Create disposable inputs for the Git and Bash exercises."""
import argparse
import os
import subprocess
from pathlib import Path


def git(cwd, *args):
    env = {**os.environ, "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull}
    return subprocess.run(["git", "-c", "core.autocrlf=false", *args], cwd=cwd,
                          env=env, check=True, text=True)


def write(path, text):
    path.write_text(text, encoding="utf8", newline="\n")


def git_cases(root):
    remote = root / "remote.git"
    repo = root / "report"
    git(root, "init", "--bare", "--initial-branch=main", str(remote))
    git(root, "init", "--initial-branch=main", str(repo))
    git(repo, "config", "user.name", "DS-100 Learner")
    git(repo, "config", "user.email", "learner@example.invalid")
    write(repo / ".gitignore", "__pycache__/\n.env\ndata/\n")
    write(repo / "analysis.py", "def eligible(amount, active):\n    return amount >= 10\n")
    write(repo / "verify.py", """from analysis import eligible

assert eligible(15, True)
assert not eligible(14, True)
assert not eligible(15, False)
print("Merged rule OK")
""")
    git(repo, "add", ".gitignore", "analysis.py", "verify.py")
    git(repo, "commit", "-m", "Start report with eligibility fixture")
    git(repo, "remote", "add", "origin", str(remote))
    git(repo, "switch", "-c", "feature/weekly-report")
    write(repo / "analysis.py", "def eligible(amount, active):\n    return amount >= 15\n")
    git(repo, "add", "analysis.py")
    git(repo, "commit", "-m", "Raise report cutoff")
    git(repo, "switch", "main")
    write(repo / "analysis.py", "def eligible(amount, active):\n    return active and amount >= 10\n")
    git(repo, "add", "analysis.py")
    git(repo, "commit", "-m", "Exclude inactive accounts")
    git(repo, "push", "-u", "origin", "main")


def terminal_case(root):
    project = root / "terminal"
    for folder, lines in {
        "import": ["INFO begin import", "ERROR invalid date", "INFO recovered",
                   "INFO previous ERROR count was 1", "ERROR missing key"],
        "train": ["INFO build design", "ERROR empty split", "WARN small sample",
                  "ERROR invalid metric", "INFO previous ERROR count was 2", "ERROR no model"],
    }.items():
        logs = project / "logs" / folder
        logs.mkdir(parents=True)
        write(logs / "run.log", "\n".join(lines) + "\n")
    reports = project / "reports"
    reports.mkdir()
    write(reports / "count.txt", "previous: 1\n")
    write(project / "summarize.py", """import os
from pathlib import Path

assert os.environ.get("RUN_MODE") == "audit", "Set RUN_MODE=audit."
old, *entries = Path("reports/count.txt").read_text(encoding="utf8").splitlines()
assert old == "previous: 1", "Preserve the original report line."
if entries:
    print(f"Audited {sum(int(count) for count in entries)} errors.")
else:
    print("Append at least one count.")
""")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="A path that does not exist yet")
    args = parser.parse_args()
    root = args.directory.resolve()
    root.mkdir()
    git_cases(root)
    terminal_case(root)
    print(root)


if __name__ == "__main__":
    main()
