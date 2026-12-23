"""Where the user's projects live, so the skill works from any install folder.

The projects folder is, in this order:
  1. the folder named in the LOKKATHA_PROJECTS environment variable
  2. the parent of a project folder that was given on the command line (projects/<slug> -> projects)
  3. ./projects under the current working folder (the user's workspace)
"""
import os


def projects_root(project_dir=None):
    env = os.environ.get("LOKKATHA_PROJECTS")
    if env:
        return os.path.abspath(env)
    if project_dir:
        return os.path.dirname(os.path.abspath(project_dir.rstrip("/\\")))
    return os.path.abspath(os.path.join(os.getcwd(), "projects"))


def library_file(project_dir=None):
    return os.path.join(projects_root(project_dir), "_characters.json")
