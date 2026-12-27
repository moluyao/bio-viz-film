# Small molecules → atom list for bio-viz-film (ideal coordinates from the RCSB Chemical Component Dictionary, or a PubChem 3D SDF).
#   python tools/mol2atoms.py <CODE|file.sdf> <out.json> [--h]     (heavy atoms only unless --h)
# Output: {"id", "atoms": [[x, y, z, element, name], ...] in nm, centred on the heavy-atom centroid, "bonds": [[i, j], ...]}
import sys, os, json, shlex, numpy as np
src, outp = sys.argv[1], sys.argv[2]; keepH = '--h' in sys.argv
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pdb_cache', 'lig')

def loops(text):
    out, lines, i = {}, text.split('\n'), 0
    while i < len(lines):
        if lines[i].strip() == 'loop_':
            cols = []; i += 1
            while i < len(lines) and lines[i].startswith('_'): cols.append(lines[i].strip()); i += 1
            rows = []
            while i < len(lines) and lines[i].strip() and not lines[i].startswith('#') and not lines[i].startswith('loop_') and not lines[i].startswith('_'):
                rows.append(shlex.split(lines[i], posix=True)); i += 1
            if cols: out[cols[0].split('.')[0]] = (cols, rows)
        else: i += 1
    return out

if src.lower().endswith('.sdf'):
    L = open(src if os.path.exists(src) else os.path.join(D, src)).read().split('\n'); na, nb = int(L[3][:3]), int(L[3][3:6])
    atoms = [[float(l[:10]), float(l[10:20]), float(l[20:30]), l[31:34].strip(), f'{l[31:34].strip()}{k + 1}'] for k, l in enumerate(L[4:4 + na])]
    bonds = [[int(l[:3]) - 1, int(l[3:6]) - 1] for l in L[4 + na:4 + na + nb]]; cid = os.path.basename(src).split('.')[0]
else:
    T = loops(open(os.path.join(D, src + '.cif'), encoding='utf-8').read()); cols, rows = T['_chem_comp_atom']; ix = {c.split('.')[1]: k for k, c in enumerate(cols)}
    atoms = []
    for r in rows:
        x, y, z = (r[ix['pdbx_model_Cartn_x_ideal']], r[ix['pdbx_model_Cartn_y_ideal']], r[ix['pdbx_model_Cartn_z_ideal']])
        if '?' in (x, y, z): x, y, z = r[ix['model_Cartn_x']], r[ix['model_Cartn_y']], r[ix['model_Cartn_z']]
        atoms.append([float(x), float(y), float(z), r[ix['type_symbol']], r[ix['atom_id']]])
    name = {a[4]: k for k, a in enumerate(atoms)}; bonds = []
    if '_chem_comp_bond' in T:
        bc, br = T['_chem_comp_bond']; bi = {c.split('.')[1]: k for k, c in enumerate(bc)}
        bonds = [[name[r[bi['atom_id_1']]], name[r[bi['atom_id_2']]]] for r in br if r[bi['atom_id_1']] in name and r[bi['atom_id_2']] in name]
    cid = src
keep = [k for k, a in enumerate(atoms) if keepH or a[3] not in ('H', 'D')]; remap = {k: n for n, k in enumerate(keep)}
A = np.array([atoms[k][:3] for k in keep]) / 10.0; c = A.mean(0)
res = {'id': cid, 'unit': 'nm', 'atoms': [[*(np.round(A[n] - c, 4).tolist()), atoms[k][3], atoms[k][4]] for n, k in enumerate(keep)],
       'bonds': [[remap[i], remap[j]] for i, j in bonds if i in remap and j in remap]}
json.dump(res, open(outp, 'w'))
print(cid, len(res['atoms']), 'atoms', len(res['bonds']), 'bonds | C names:', ' '.join(a[4] for a in res['atoms'] if a[3] == 'C')[:200])
