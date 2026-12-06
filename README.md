# python-oneliner

A tiny deterministic program that writes one surprising line of Python — a Sierpinski triangle drawn with a bitwise trick — to /output/entry.txt and prints it.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22 or later, standard library only. It writes the same bytes on every run.
