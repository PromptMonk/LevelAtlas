import json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
levels=json.loads((root/'levels.json').read_text())
seen=set()
for l in levels:
    id=l['id']
    assert len(id)==3 and id.isdigit() and 1<=int(id)<=100 and id not in seen, id
    seen.add(id)
    assert l['path']==f'levels/{id}/index.html'
    assert (root/l['path']).is_file()
    assert (root/f'levels/{id}/credits.md').is_file()
    assert l['title']['en'] and l['description']['en'] and l['author']
    assert '<script src="../level-api.js">' in (root/l['path']).read_text()
assert len(seen)<=100
print(f'Validated {len(seen)} registered playable levels.')
