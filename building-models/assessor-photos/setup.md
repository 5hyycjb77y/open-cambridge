# Set up

Do this once. It takes a few minutes, mostly downloading.

**1. Get the project.** On GitHub, fork `burhanazeem/open-cambridge`, then clone your fork. A shallow copy is enough and still takes about 1 GB.

```bash
git clone --depth 1 https://github.com/YOUR-NAME/open-cambridge.git
```

```bash
cd open-cambridge
```

**2. Make a Python 3.13 environment.** Other versions are not tested.

```bash
python3.13 -m venv .venv
```

```bash
.venv/bin/pip install -r building-models/requirements.txt
```

If you don't have Python 3.13, install it from python.org or your package manager. If you use `uv`, `uv venv --seed --python 3.13` replaces the first command.

**3. Check it.**

```bash
.venv/bin/python building-models/assessor-photos/tools/check_setup.py
```

It should end with `Ready.` Otherwise fix each line that starts with `FIX`.

**4. Work on your own branch**, not on `main`:

```bash
git switch -c buildings/my-first-model
```

## Good to know

- **Run every command from the top folder of the repository**, the one that holds `building-models`. All the commands in this guide are written that way.
- The first model you build downloads two small viewer files. After that, building works offline.
- Everything private goes in `building-models/work/`, which Git ignores: photos, laser points and built models.
- Don't edit the scripts in `building-models/` while modeling. Each saved model records which version made it, and whether that version had local changes.

Next: [make your first model](first-model.md).
