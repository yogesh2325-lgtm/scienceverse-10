#!/usr/bin/env python3
"""
SCIENCEVERSE 10 — Multi-Mesh Educational glTF 2.0 (.glb) Generator
Original Scientifically Structured 3D Biology Models (CC BY 4.0 — Made by Yogesh)

Generates 19 genuine, spec-compliant, multi-mesh glTF 2.0 (.glb) binary files
in `models/` so every major organ/structure has its own separated named mesh
for independent 360° selection, highlighting, hiding/showing, isolation, and exploded view.
"""

import json
import math
import os
import struct
import numpy as np

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models")
COPYRIGHT = "Original Educational 3D Biology Model by SCIENCEVERSE 10 (Made by Yogesh), CC BY 4.0"


# ==================== LOW-LEVEL 3D GEOMETRY PRIMITIVES ====================

def _normalize_rows(arr):
    n = np.linalg.norm(arr, axis=1, keepdims=True)
    n = np.where(n < 1e-8, 1.0, n)
    return arr / n


def make_sphere(rx=1.0, ry=1.0, rz=1.0, cx=0.0, cy=0.0, cz=0.0, seg_u=20, seg_v=14, phi_start=0.0, phi_len=2*math.pi):
    verts, norms, idx = [], [], []
    for iv in range(seg_v + 1):
        v = iv / seg_v
        theta = v * math.pi
        st, ct = math.sin(theta), math.cos(theta)
        for iu in range(seg_u + 1):
            u = iu / seg_u
            phi = phi_start + u * phi_len
            sp, cp = math.sin(phi), math.cos(phi)
            nx, ny, nz = st * cp, ct, st * sp
            verts.append([cx + rx * nx, cy + ry * ny, cz + rz * nz])
            norms.append([nx / max(rx, 1e-4), ny / max(ry, 1e-4), nz / max(rz, 1e-4)])
    stride = seg_u + 1
    for iv in range(seg_v):
        for iu in range(seg_u):
            a = iv * stride + iu
            b = a + 1
            c = a + stride
            d = c + 1
            idx.extend([a, c, b, b, c, d])
    v_arr = np.array(verts, dtype=np.float32)
    n_arr = _normalize_rows(np.array(norms, dtype=np.float32)).astype(np.float32)
    i_arr = np.array(idx, dtype=np.uint32)
    return v_arr, n_arr, i_arr


def make_box(sx=1.0, sy=1.0, sz=1.0, cx=0.0, cy=0.0, cz=0.0):
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    faces = [
        ([0, 0, 1], [(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]),
        ([0, 0, -1], [(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)]),
        ([1, 0, 0], [(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)]),
        ([-1, 0, 0], [(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)]),
        ([0, 1, 0], [(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)]),
        ([0, -1, 0], [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)]),
    ]
    verts, norms, idx = [], [], []
    for n, quad in faces:
        base = len(verts)
        for px, py, pz in quad:
            verts.append([cx + px, cy + py, cz + pz])
            norms.append(n)
        idx.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    return np.array(verts, dtype=np.float32), np.array(norms, dtype=np.float32), np.array(idx, dtype=np.uint32)


def make_cylinder(r_top=0.3, r_bot=0.3, height=1.0, cx=0.0, cy=0.0, cz=0.0, seg=18, rx=0.0, ry=0.0, rz=0.0):
    verts, norms, idx = [], [], []
    hh = height * 0.5
    for i in range(seg + 1):
        a = (i / seg) * 2 * math.pi
        ca, sa = math.cos(a), math.sin(a)
        verts.append([r_bot * ca, -hh, r_bot * sa])
        norms.append([ca, 0.0, sa])
        verts.append([r_top * ca, hh, r_top * sa])
        norms.append([ca, 0.0, sa])
    for i in range(seg):
        b0 = i * 2
        t0 = b0 + 1
        b1 = b0 + 2
        t1 = b0 + 3
        idx.extend([b0, t0, b1, b1, t0, t1])
    # Top and bottom caps
    bot_c = len(verts)
    verts.append([0.0, -hh, 0.0]); norms.append([0.0, -1.0, 0.0])
    top_c = len(verts)
    verts.append([0.0, hh, 0.0]); norms.append([0.0, 1.0, 0.0])
    for i in range(seg):
        a0 = (i / seg) * 2 * math.pi
        a1 = ((i + 1) / seg) * 2 * math.pi
        v0 = len(verts)
        verts.append([r_bot * math.cos(a0), -hh, r_bot * math.sin(a0)]); norms.append([0.0, -1.0, 0.0])
        verts.append([r_bot * math.cos(a1), -hh, r_bot * math.sin(a1)]); norms.append([0.0, -1.0, 0.0])
        idx.extend([bot_c, v0 + 1, v0])
        v1 = len(verts)
        verts.append([r_top * math.cos(a0), hh, r_top * math.sin(a0)]); norms.append([0.0, 1.0, 0.0])
        verts.append([r_top * math.cos(a1), hh, r_top * math.sin(a1)]); norms.append([0.0, 1.0, 0.0])
        idx.extend([top_c, v1, v1 + 1])

    v_arr = np.array(verts, dtype=np.float32)
    n_arr = _normalize_rows(np.array(norms, dtype=np.float32)).astype(np.float32)
    v_arr, n_arr = rotate_mesh(v_arr, n_arr, rx, ry, rz)
    v_arr = v_arr + np.array([cx, cy, cz], dtype=np.float32)
    return v_arr, n_arr, np.array(idx, dtype=np.uint32)


def rotate_mesh(v, n, rx=0.0, ry=0.0, rz=0.0):
    if rx == 0.0 and ry == 0.0 and rz == 0.0:
        return v, n
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float32)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float32)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float32)
    R = Rz @ Ry @ Rx
    return (v @ R.T).astype(np.float32), _normalize_rows((n @ R.T).astype(np.float32)).astype(np.float32)


def make_tube(points, radius=0.14, radial_seg=12, taper=1.0):
    pts = np.array(points, dtype=np.float32)
    m = len(pts)
    verts, norms, idx = [], [], []
    prev_up = np.array([0.0, 0.0, 1.0], dtype=np.float32)
    for i in range(m):
        if i == 0:
            tang = pts[1] - pts[0]
        elif i == m - 1:
            tang = pts[-1] - pts[-2]
        else:
            tang = pts[i + 1] - pts[i - 1]
        tl = np.linalg.norm(tang)
        tang = tang / tl if tl > 1e-6 else np.array([0.0, 1.0, 0.0], dtype=np.float32)
        if abs(np.dot(tang, prev_up)) > 0.92:
            prev_up = np.array([1.0, 0.0, 0.0], dtype=np.float32)
        side = np.cross(tang, prev_up)
        sl = np.linalg.norm(side)
        side = side / sl if sl > 1e-6 else np.array([1.0, 0.0, 0.0], dtype=np.float32)
        up = np.cross(side, tang)
        prev_up = up
        r = radius * (1.0 + (taper - 1.0) * (i / max(m - 1, 1)))
        for j in range(radial_seg + 1):
            a = (j / radial_seg) * 2 * math.pi
            d = math.cos(a) * side + math.sin(a) * up
            verts.append(pts[i] + r * d)
            norms.append(d)
    stride = radial_seg + 1
    for i in range(m - 1):
        for j in range(radial_seg):
            a = i * stride + j
            b = a + 1
            c = a + stride
            d = c + 1
            idx.extend([a, c, b, b, c, d])
    return np.array(verts, dtype=np.float32), _normalize_rows(np.array(norms, dtype=np.float32)).astype(np.float32), np.array(idx, dtype=np.uint32)


def merge_parts(parts):
    vs, ns, idxs = [], [], []
    offset = 0
    for v, n, i in parts:
        vs.append(v)
        ns.append(n)
        idxs.append(i + offset)
        offset += len(v)
    return np.vstack(vs).astype(np.float32), np.vstack(ns).astype(np.float32), np.concatenate(idxs).astype(np.uint32)


def hex_rgba(hex_color, alpha=1.0):
    h = hex_color.lstrip('#')
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return [round(r, 4), round(g, 4), round(b, 4), alpha]


# ==================== GLTF 2.0 BINARY (.GLB) PACKER ====================

def write_glb(filename, title, named_meshes):
    """
    named_meshes: list of dicts:
      { "name": str, "mesh": (verts, norms, indices), "color": "#rrggbb",
        "roughness": 0.45, "metallic": 0.05, "alpha": 1.0 }
    """
    bin_chunks = []
    byte_offset = 0
    buffer_views = []
    accessors = []
    materials = []
    meshes = []
    nodes = []

    def add_buffer_data(raw_bytes, target):
        nonlocal byte_offset
        pad = (4 - (len(raw_bytes) % 4)) % 4
        chunk = raw_bytes + (b'\x00' * pad)
        bv_idx = len(buffer_views)
        buffer_views.append({
            "buffer": 0,
            "byteOffset": byte_offset,
            "byteLength": len(raw_bytes),
            "target": target
        })
        bin_chunks.append(chunk)
        byte_offset += len(chunk)
        return bv_idx

    for item in named_meshes:
        v, n, idx = item["mesh"]
        v = np.ascontiguousarray(v, dtype=np.float32)
        n = np.ascontiguousarray(n, dtype=np.float32)
        idx = np.ascontiguousarray(idx, dtype=np.uint32)

        bv_pos = add_buffer_data(v.tobytes(), 34962)
        bv_nrm = add_buffer_data(n.tobytes(), 34962)
        bv_idx = add_buffer_data(idx.tobytes(), 34963)

        acc_pos = len(accessors)
        accessors.append({
            "bufferView": bv_pos,
            "componentType": 5126,
            "count": int(len(v)),
            "type": "VEC3",
            "min": [float(x) for x in v.min(axis=0)],
            "max": [float(x) for x in v.max(axis=0)]
        })
        acc_nrm = len(accessors)
        accessors.append({
            "bufferView": bv_nrm,
            "componentType": 5126,
            "count": int(len(n)),
            "type": "VEC3"
        })
        acc_idx = len(accessors)
        accessors.append({
            "bufferView": bv_idx,
            "componentType": 5125,
            "count": int(len(idx)),
            "type": "SCALAR"
        })

        mat_idx = len(materials)
        alpha = item.get("alpha", 1.0)
        mat = {
            "name": item["name"] + "_Mat",
            "pbrMetallicRoughness": {
                "baseColorFactor": hex_rgba(item["color"], alpha),
                "metallicFactor": item.get("metallic", 0.06),
                "roughnessFactor": item.get("roughness", 0.45)
            },
            "doubleSided": True
        }
        if alpha < 0.99:
            mat["alphaMode"] = "BLEND"
        materials.append(mat)

        mesh_idx = len(meshes)
        meshes.append({
            "name": item["name"],
            "primitives": [{
                "attributes": {"POSITION": acc_pos, "NORMAL": acc_nrm},
                "indices": acc_idx,
                "material": mat_idx
            }]
        })
        nodes.append({"name": item["name"], "mesh": mesh_idx})

    bin_blob = b"".join(bin_chunks)
    gltf = {
        "asset": {
            "version": "2.0",
            "generator": "SCIENCEVERSE 10 Multi-Mesh Educational GLB Builder",
            "copyright": f'"{title}" — {COPYRIGHT}'
        },
        "scene": 0,
        "scenes": [{"name": title, "nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_blob)}]
    }
    json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
    json_pad = (4 - (len(json_bytes) % 4)) % 4
    json_chunk = json_bytes + (b" " * json_pad)

    total_len = 12 + 8 + len(json_chunk) + 8 + len(bin_blob)
    header = struct.pack("<III", 0x46546C67, 2, total_len)
    c0 = struct.pack("<II", len(json_chunk), 0x4E4F534A) + json_chunk
    c1 = struct.pack("<II", len(bin_blob), 0x004E4942) + bin_blob

    out_path = os.path.join(OUT_DIR, filename)
    with open(out_path, "wb") as f:
        f.write(header + c0 + c1)
    return out_path, len(named_meshes), total_len


# ==================== 19 MULTI-MESH BIOLOGY GLB BUILDERS ====================


def make_cutaway_box(w, h, d, cx=0.0, cy=0.0, cz=0.0, thick=0.14):
    """Open-front cutaway box (back, bottom, top, left, right walls — ZERO front fog!)."""
    parts = [
        make_box(w, h, thick, cx, cy, cz - d / 2.0 + thick / 2.0),           # back
        make_box(w, thick, d, cx, cy - h / 2.0 + thick / 2.0, cz),           # bottom
        make_box(w, thick, d * 0.55, cx, cy + h / 2.0 - thick / 2.0, cz - d * 0.22), # partial top rim
        make_box(thick, h, d, cx - w / 2.0 + thick / 2.0, cy, cz),           # left
        make_box(thick, h, d, cx + w / 2.0 - thick / 2.0, cy, cz),           # right
    ]
    return merge_parts(parts)


def make_pea_plant(cx, base_y, cz, height=1.55, leaves=4):
    """Sculpted leafy 3D pea plant with curved stem, paired leaves, pods & top flower."""
    parts = [
        make_tube([
            [cx, base_y, cz],
            [cx + 0.04, base_y + height * 0.35, cz + 0.03],
            [cx - 0.03, base_y + height * 0.72, cz - 0.02],
            [cx, base_y + height, cz]
        ], radius=0.042, taper=0.65)
    ]
    for i in range(leaves):
        t = (i + 1) / (leaves + 0.6)
        ly = base_y + height * t
        side = 1 if i % 2 == 0 else -1
        # Paired angled leaves
        lf_v, lf_n, lf_i = make_sphere(0.22, 0.08, 0.11)
        rv, rn = rotate_mesh(lf_v, lf_n, 0.2, 0.25 * side, 0.42 * side)
        parts.append((rv + np.array([cx + 0.17 * side, ly, cz + 0.03], dtype=np.float32), rn, lf_i))
        rv2, rn2 = rotate_mesh(lf_v, lf_n, -0.2, -0.25 * side, -0.38 * side)
        parts.append((rv2 + np.array([cx - 0.15 * side, ly - 0.05, cz - 0.03], dtype=np.float32), rn2, lf_i))
    # Pea pod + blossom crown
    pod_v, pod_n, pod_i = make_sphere(0.16, 0.06, 0.06)
    pv, pn = rotate_mesh(pod_v, pod_n, 0.0, 0.2, -0.65)
    parts.append((pv + np.array([cx + 0.14, base_y + height * 0.62, cz + 0.08], dtype=np.float32), pn, pod_i))
    # Top blossom cluster
    for a in [0.0, 2.1, 4.2]:
        parts.append(make_sphere(0.10, 0.11, 0.08, cx + 0.07 * math.cos(a), base_y + height + 0.06, cz + 0.07 * math.sin(a)))
    return merge_parts(parts)

def build_all():
    os.makedirs(OUT_DIR, exist_ok=True)
    results = []

    # 1. Complete Human Digestive System (10 separated meshes)
    results.append(write_glb("digestive_system.glb", "Complete Human Digestive System", [
        {"name": "Mouth_Buccal_Cavity", "color": "#f472b6", "mesh": merge_parts([
            make_sphere(0.32, 0.22, 0.28, 0.0, 2.35, 0.15),
            make_sphere(0.22, 0.08, 0.20, 0.0, 2.27, 0.22)
        ])},
        {"name": "Salivary_Glands", "color": "#fbbf24", "mesh": merge_parts([
            make_sphere(0.14, 0.16, 0.12, -0.34, 2.32, 0.05),
            make_sphere(0.14, 0.16, 0.12, 0.34, 2.32, 0.05),
            make_sphere(0.10, 0.09, 0.10, -0.22, 2.12, 0.14),
            make_sphere(0.10, 0.09, 0.10, 0.22, 2.12, 0.14)
        ])},
        {"name": "Oesophagus", "color": "#fb7185", "mesh": make_tube(
            [[0.0, 2.2, 0.0], [0.02, 1.75, 0.0], [0.04, 1.3, 0.0], [0.12, 0.92, 0.02]], radius=0.11
        )},
        {"name": "Stomach", "color": "#e11d48", "mesh": merge_parts([
            make_sphere(0.42, 0.34, 0.30, 0.38, 0.62, 0.05),
            make_sphere(0.32, 0.26, 0.26, 0.18, 0.36, 0.06),
            make_tube([[0.12, 0.92, 0.02], [0.42, 0.72, 0.05], [0.35, 0.36, 0.06], [0.06, 0.26, 0.05]], radius=0.19)
        ])},
        {"name": "Liver", "color": "#991b1b", "mesh": merge_parts([
            make_sphere(0.55, 0.32, 0.34, -0.45, 0.78, 0.10),
            make_sphere(0.30, 0.20, 0.24, -0.05, 0.85, 0.12)
        ])},
        {"name": "Gallbladder", "color": "#16a34a", "mesh": make_sphere(0.14, 0.20, 0.14, -0.35, 0.48, 0.22)},
        {"name": "Pancreas", "color": "#f59e0b", "mesh": make_tube(
            [[-0.08, 0.26, -0.10], [0.20, 0.28, -0.12], [0.55, 0.36, -0.10]], radius=0.13, taper=0.65
        )},
        {"name": "Small_Intestine", "color": "#f9a8d4", "mesh": make_tube([
            [0.06, 0.26, 0.05], [-0.35, 0.10, 0.08], [0.38, -0.05, 0.12],
            [-0.36, -0.22, 0.08], [0.36, -0.38, 0.12], [-0.32, -0.54, 0.08],
            [0.30, -0.70, 0.10], [-0.25, -0.85, 0.08], [-0.42, -0.92, 0.05]
        ], radius=0.11)},
        {"name": "Large_Intestine", "color": "#c084fc", "mesh": make_tube([
            [-0.64, -0.95, 0.0], [-0.66, -0.35, 0.0], [-0.62, 0.16, 0.02],
            [0.0, 0.22, 0.12], [0.62, 0.14, 0.02], [0.65, -0.42, 0.0],
            [0.58, -0.95, 0.0], [0.15, -1.12, -0.02]
        ], radius=0.17)},
        {"name": "Rectum_Anus", "color": "#a855f7", "mesh": make_tube(
            [[0.15, -1.12, -0.02], [0.02, -1.32, -0.02], [0.0, -1.58, -0.02]], radius=0.13, taper=0.75
        )},
    ]))

    # 2. Complete Human Respiratory System (8 separated meshes)
    results.append(write_glb("respiratory_system.glb", "Complete Human Respiratory System", [
        {"name": "Nasal_Cavity", "color": "#f472b6", "mesh": merge_parts([
            make_sphere(0.24, 0.18, 0.26, 0.0, 2.05, 0.14),
            make_cylinder(0.12, 0.14, 0.35, 0.0, 1.78, 0.04)
        ])},
        {"name": "Trachea_Windpipe", "color": "#38bdf8", "mesh": merge_parts([
            make_cylinder(0.14, 0.15, 1.15, 0.0, 1.12, 0.0),
            *[make_cylinder(0.17, 0.17, 0.05, 0.0, 0.65 + i * 0.14, 0.0) for i in range(7)]
        ])},
        {"name": "Bronchi", "color": "#0ea5e9", "mesh": merge_parts([
            make_tube([[0.0, 0.56, 0.0], [-0.36, 0.32, 0.0], [-0.62, 0.15, 0.0]], radius=0.10),
            make_tube([[0.0, 0.56, 0.0], [0.36, 0.32, 0.0], [0.62, 0.15, 0.0]], radius=0.10)
        ])},
        {"name": "Right_Lung", "color": "#fb7185", "alpha": 0.85, "mesh": merge_parts([
            make_sphere(0.56, 0.92, 0.44, -0.78, 0.05, 0.0),
            make_sphere(0.45, 0.52, 0.38, -0.72, -0.45, 0.02)
        ])},
        {"name": "Left_Lung", "color": "#f43f5e", "alpha": 0.85, "mesh": merge_parts([
            make_sphere(0.52, 0.88, 0.42, 0.78, 0.08, 0.0),
            make_sphere(0.40, 0.48, 0.36, 0.78, -0.42, 0.02)
        ])},
        {"name": "Bronchioles", "color": "#7dd3fc", "mesh": merge_parts([
            make_tube([[-0.60, 0.15, 0.0], [-0.88, -0.05, 0.08], [-1.02, -0.35, 0.12]], radius=0.045),
            make_tube([[-0.60, 0.15, 0.0], [-0.72, -0.25, 0.12], [-0.82, -0.58, 0.10]], radius=0.045),
            make_tube([[0.60, 0.15, 0.0], [0.88, -0.05, 0.08], [1.02, -0.35, 0.12]], radius=0.045),
            make_tube([[0.60, 0.15, 0.0], [0.72, -0.25, 0.12], [0.82, -0.58, 0.10]], radius=0.045),
        ])},
        {"name": "Alveoli_Sacs", "color": "#fde047", "mesh": merge_parts([
            make_sphere(0.11, 0.11, 0.11, -1.04 + dx, -0.38 + dy, 0.14)
            for dx, dy in [(-0.07, 0), (0.07, 0), (0, 0.08), (0, -0.08)]
        ] + [
            make_sphere(0.11, 0.11, 0.11, 1.04 + dx, -0.38 + dy, 0.14)
            for dx, dy in [(-0.07, 0), (0.07, 0), (0, 0.08), (0, -0.08)]
        ])},
        {"name": "Diaphragm", "color": "#c084fc", "mesh": make_sphere(1.38, 0.24, 0.56, 0.0, -1.05, 0.0)},
    ]))

    # 3. Human Heart 4-Chamber Internal Section (9 separated meshes)
    results.append(write_glb("heart_section.glb", "Human Heart Longitudinal Section (4 Chambers)", [
        {"name": "Right_Atrium", "color": "#3b82f6", "mesh": make_sphere(0.46, 0.42, 0.36, -0.52, 0.52, 0.0)},
        {"name": "Left_Atrium", "color": "#ef4444", "mesh": make_sphere(0.46, 0.42, 0.36, 0.52, 0.52, 0.0)},
        {"name": "Right_Ventricle", "color": "#2563eb", "mesh": make_sphere(0.50, 0.68, 0.40, -0.45, -0.35, 0.02)},
        {"name": "Left_Ventricle", "color": "#dc2626", "mesh": make_sphere(0.56, 0.78, 0.44, 0.48, -0.40, 0.02)},
        {"name": "Septum", "color": "#fca5a5", "mesh": make_box(0.16, 1.55, 0.44, 0.0, -0.06, 0.02)},
        {"name": "Aorta", "color": "#b91c1c", "mesh": make_tube(
            [[0.30, 0.30, 0.0], [0.22, 1.15, 0.0], [-0.10, 1.48, -0.05], [-0.42, 1.25, -0.15], [-0.44, 0.65, -0.24]], radius=0.16
        )},
        {"name": "Vena_Cava", "color": "#1d4ed8", "mesh": merge_parts([
            make_cylinder(0.14, 0.14, 0.90, -0.78, 1.05, -0.05),
            make_cylinder(0.14, 0.14, 0.85, -0.78, -0.95, -0.08)
        ])},
        {"name": "Pulmonary_Artery", "color": "#60a5fa", "mesh": merge_parts([
            make_tube([[-0.25, 0.20, 0.18], [-0.15, 0.95, 0.16], [-0.82, 1.12, 0.08]], radius=0.12),
            make_tube([[-0.15, 0.95, 0.16], [0.68, 1.08, 0.08]], radius=0.11)
        ])},
        {"name": "Pulmonary_Veins", "color": "#f87171", "mesh": merge_parts([
            make_cylinder(0.09, 0.09, 0.65, 1.05, 0.62, -0.04, rz=math.pi/2),
            make_cylinder(0.09, 0.09, 0.65, 1.05, 0.40, -0.04, rz=math.pi/2)
        ])},
    ]))

    # 4. MANDATORY Enlarged 3D Nephron (8 separated meshes)
    results.append(write_glb("nephron.glb", "Human Nephron (Structural & Functional Unit of Kidney)", [
        {"name": "Bowmans_Capsule", "color": "#f59e0b", "alpha": 0.78, "mesh": make_sphere(
            0.52, 0.52, 0.52, -1.45, 0.95, 0.0, phi_start=0.5, phi_len=1.7 * math.pi
        )},
        {"name": "Glomerulus", "color": "#ef4444", "mesh": merge_parts([
            make_sphere(0.28, 0.28, 0.28, -1.45, 0.95, 0.0),
            make_tube([[-1.60, 1.05, 0.10], [-1.32, 1.08, -0.10], [-1.52, 0.82, -0.08], [-1.30, 0.88, 0.12]], radius=0.07)
        ])},
        {"name": "Afferent_Arteriole", "color": "#dc2626", "mesh": make_tube(
            [[-2.30, 1.35, 0.0], [-1.90, 1.18, 0.0], [-1.62, 1.05, 0.0]], radius=0.09
        )},
        {"name": "Efferent_Arteriole", "color": "#f87171", "mesh": make_tube(
            [[-1.62, 0.85, 0.0], [-1.92, 0.68, 0.0], [-2.25, 0.55, 0.0]], radius=0.065
        )},
        {"name": "Proximal_Convoluted_Tubule", "color": "#eab308", "mesh": make_tube([
            [-0.95, 0.95, 0.0], [-0.65, 1.25, 0.18], [-0.38, 0.78, -0.16],
            [-0.12, 1.22, 0.15], [0.05, 0.65, 0.0]
        ], radius=0.11)},
        {"name": "Loop_of_Henle", "color": "#38bdf8", "mesh": make_tube([
            [0.05, 0.65, 0.0], [0.06, -0.25, 0.0], [0.08, -1.35, 0.0],
            [0.24, -1.58, 0.0], [0.42, -1.35, 0.0], [0.44, -0.25, 0.0], [0.46, 0.65, 0.0]
        ], radius=0.085)},
        {"name": "Distal_Convoluted_Tubule", "color": "#a855f7", "mesh": make_tube([
            [0.46, 0.65, 0.0], [0.68, 1.15, 0.16], [0.95, 0.72, -0.15],
            [1.22, 1.12, 0.12], [1.55, 0.90, 0.0]
        ], radius=0.105)},
        {"name": "Collecting_Duct", "color": "#22c55e", "mesh": merge_parts([
            make_cylinder(0.16, 0.19, 3.0, 1.65, -0.15, 0.0),
            make_cylinder(0.08, 0.08, 0.35, 1.90, 0.40, 0.0, rz=math.pi/2.5),
            make_cylinder(0.08, 0.08, 0.35, 1.90, -0.40, 0.0, rz=math.pi/2.5)
        ])},
    ]))

    # 5. Kidney Longitudinal Section (6 separated meshes)
    results.append(write_glb("kidney_ls.glb", "Human Kidney Longitudinal Section (L.S.)", [
        {"name": "Renal_Cortex", "color": "#b91c1c", "mesh": merge_parts([
            make_sphere(0.85, 1.45, 0.40, -0.15, 0.0, -0.18),
            make_sphere(0.62, 0.72, 0.36, 0.18, 0.68, -0.16),
            make_sphere(0.62, 0.72, 0.36, 0.18, -0.68, -0.16)
        ])},
        {"name": "Renal_Medulla_Pyramids", "color": "#f97316", "mesh": merge_parts([
            make_cylinder(0.06, 0.24, 0.42, -0.25 + 0.32 * math.cos(a), 0.78 * math.sin(a), 0.16, rz=a - math.pi/2)
            for a in [1.9, 2.4, 2.9, 3.4, 3.9, 4.4]
        ])},
        {"name": "Renal_Pelvis", "color": "#fde047", "mesh": merge_parts([
            make_sphere(0.32, 0.44, 0.22, 0.18, 0.0, 0.18),
            make_tube([[0.18, 0.0, 0.18], [0.58, -0.18, 0.12]], radius=0.14)
        ])},
        {"name": "Renal_Artery", "color": "#ef4444", "mesh": make_tube(
            [[1.35, 0.30, 0.12], [0.65, 0.22, 0.14], [0.22, 0.16, 0.16]], radius=0.10
        )},
        {"name": "Renal_Vein", "color": "#3b82f6", "mesh": make_tube(
            [[1.35, -0.02, 0.08], [0.65, 0.02, 0.10], [0.22, 0.04, 0.12]], radius=0.11
        )},
        {"name": "Ureter", "color": "#facc15", "mesh": make_tube(
            [[0.58, -0.18, 0.12], [0.78, -0.75, 0.08], [0.85, -1.65, 0.05]], radius=0.09
        )},
    ]))

    # 6. Complete 3D Neuron (7 separated meshes)
    results.append(write_glb("neuron.glb", "Human Neuron (Nerve Cell)", [
        {"name": "Cell_Body_Soma", "color": "#38bdf8", "mesh": make_sphere(0.55, 0.50, 0.46, -1.55, 0.0, 0.0)},
        {"name": "Nucleus", "color": "#1e3a8a", "mesh": make_sphere(0.24, 0.24, 0.24, -1.55, 0.0, 0.24)},
        {"name": "Dendrites", "color": "#7dd3fc", "mesh": merge_parts([
            make_tube([[-1.55, 0.0, 0.0], [-1.55 + 0.95*math.cos(a), 0.95*math.sin(a), 0.25*math.sin(2*a)],
                       [-1.55 + 1.35*math.cos(a+0.15), 1.35*math.sin(a+0.15), 0.15*math.cos(a)]], radius=0.06, taper=0.35)
            for a in [1.1, 1.7, 2.3, 2.9, 3.5, 4.1, 4.7, 5.2]
        ])},
        {"name": "Axon", "color": "#0ea5e9", "mesh": make_cylinder(0.08, 0.08, 2.95, 0.15, 0.0, 0.0, rz=math.pi/2)},
        {"name": "Myelin_Sheath", "color": "#fbbf24", "mesh": merge_parts([
            make_cylinder(0.18, 0.18, 0.44, -0.72 + i * 0.56, 0.0, 0.0, rz=math.pi/2)
            for i in range(4)
        ])},
        {"name": "Nodes_of_Ranvier", "color": "#f43f5e", "mesh": merge_parts([
            make_cylinder(0.11, 0.11, 0.08, -0.44 + i * 0.56, 0.0, 0.0, rz=math.pi/2)
            for i in range(3)
        ])},
        {"name": "Nerve_Endings", "color": "#a855f7", "mesh": merge_parts([
            make_tube([[1.55, 0.0, 0.0], [1.95, dy, dz], [2.25, dy*1.35, dz*1.2]], radius=0.05, taper=0.5)
            for dy, dz in [(0.55, 0.15), (0.20, -0.25), (-0.20, 0.25), (-0.55, -0.15), (0.0, 0.0)]
        ] + [
            make_sphere(0.09, 0.09, 0.09, 2.28, dy*1.35, dz*1.2)
            for dy, dz in [(0.55, 0.15), (0.20, -0.25), (-0.20, 0.25), (-0.55, -0.15), (0.0, 0.0)]
        ])},
    ]))

    # 7. Reflex Arc (6 separated meshes)
    results.append(write_glb("reflex_arc.glb", "Spinal Cord Reflex Arc", [
        {"name": "Receptor_Skin", "color": "#fb923c", "mesh": make_box(0.50, 0.85, 0.35, -1.95, 0.55, 0.0)},
        {"name": "Sensory_Neuron", "color": "#38bdf8", "mesh": merge_parts([
            make_tube([[-1.70, 0.62, 0.0], [-0.85, 0.82, 0.05], [0.15, 0.45, 0.08], [0.55, 0.28, 0.05]], radius=0.07),
            make_sphere(0.16, 0.16, 0.16, -0.45, 0.86, 0.06)
        ])},
        {"name": "Spinal_Cord", "color": "#e2e8f0", "alpha": 0.72, "mesh": merge_parts([
            make_cylinder(0.88, 0.88, 0.55, 0.95, 0.0, 0.0, rx=math.pi/2),
            make_box(0.52, 0.72, 0.60, 0.95, 0.0, 0.0)
        ])},
        {"name": "Relay_Interneuron", "color": "#a855f7", "mesh": make_tube(
            [[0.55, 0.28, 0.05], [0.95, 0.08, 0.14], [0.58, -0.26, 0.05]], radius=0.075
        )},
        {"name": "Motor_Neuron", "color": "#22c55e", "mesh": make_tube(
            [[0.58, -0.26, 0.05], [-0.35, -0.68, 0.05], [-1.35, -0.62, 0.0], [-1.72, -0.58, 0.0]], radius=0.075
        )},
        {"name": "Effector_Muscle", "color": "#ef4444", "mesh": make_sphere(0.42, 0.65, 0.34, -1.95, -0.58, 0.0)},
    ]))

    # 8. MANDATORY Human Male Reproductive System (8 separated organic NCERT meshes)
    results.append(write_glb("male_reproductive_system.glb", "Human Male Reproductive System", [
        {"name": "Testes", "color": "#f472b6", "mesh": merge_parts([
            make_sphere(0.24, 0.35, 0.22, -0.32, -1.06, 0.16, seg_u=24, seg_v=18),
            make_sphere(0.24, 0.35, 0.22, 0.32, -1.06, 0.16, seg_u=24, seg_v=18)
        ])},
        {"name": "Scrotum", "color": "#fda4af", "mesh": merge_parts([
            # Open-front cutaway scrotum cradle so testes & epididymis are 100% clear
            make_sphere(0.76, 0.58, 0.46, 0.0, -1.08, 0.14, seg_u=24, seg_v=18, phi_start=math.pi, phi_len=math.pi),
            make_sphere(0.32, 0.14, 0.26, 0.0, -1.56, 0.14, seg_u=18, seg_v=12)
        ])},
        {"name": "Epididymis", "color": "#fb923c", "mesh": merge_parts([
            make_tube([[-0.50, -1.30, 0.14], [-0.57, -1.06, 0.10], [-0.46, -0.78, 0.12], [-0.28, -0.68, 0.15]], radius=0.075),
            make_tube([[0.50, -1.30, 0.14], [0.57, -1.06, 0.10], [0.46, -0.78, 0.12], [0.28, -0.68, 0.15]], radius=0.075)
        ])},
        {"name": "Vas_Deferens", "color": "#38bdf8", "mesh": merge_parts([
            make_tube([[-0.28, -0.68, 0.15], [-0.62, -0.05, 0.12], [-0.66, 0.65, 0.04], [-0.45, 1.05, -0.08], [-0.14, 0.66, -0.18]], radius=0.058),
            make_tube([[0.28, -0.68, 0.15], [0.62, -0.05, 0.12], [0.66, 0.65, 0.04], [0.45, 1.05, -0.08], [0.14, 0.66, -0.18]], radius=0.058)
        ])},
        {"name": "Seminal_Vesicles", "color": "#eab308", "mesh": merge_parts([
            make_sphere(0.15, 0.24, 0.12, -0.32, 0.66, -0.22),
            make_sphere(0.12, 0.18, 0.10, -0.42, 0.78, -0.24),
            make_sphere(0.15, 0.24, 0.12, 0.32, 0.66, -0.22),
            make_sphere(0.12, 0.18, 0.10, 0.42, 0.78, -0.24)
        ])},
        {"name": "Prostate_Gland", "color": "#a855f7", "mesh": merge_parts([
            make_sphere(0.36, 0.28, 0.28, 0.0, 0.28, -0.04, seg_u=24, seg_v=18),
            make_sphere(0.24, 0.20, 0.22, -0.16, 0.32, -0.04, seg_u=18, seg_v=12),
            make_sphere(0.24, 0.20, 0.22, 0.16, 0.32, -0.04, seg_u=18, seg_v=12)
        ])},
        {"name": "Urethra", "color": "#22d3ee", "mesh": make_tube(
            [[0.0, 0.62, -0.02], [0.0, 0.22, 0.0], [0.0, -0.12, 0.18], [0.0, -0.42, 0.56], [0.0, -0.72, 0.96]], radius=0.055
        )},
        {"name": "Penis", "color": "#fb7185", "mesh": merge_parts([
            make_tube([[0.0, -0.06, 0.14], [0.0, -0.36, 0.52], [0.0, -0.66, 0.90]], radius=0.16, taper=0.92),
            make_sphere(0.17, 0.16, 0.20, 0.0, -0.71, 0.96, seg_u=20, seg_v=14)
        ])},
    ]))

    # 9. MANDATORY Human Female Reproductive System (6 separated organic NCERT meshes)
    results.append(write_glb("female_reproductive_system.glb", "Human Female Reproductive System", [
        {"name": "Right_Ovary", "color": "#f59e0b", "mesh": merge_parts([
            make_sphere(0.28, 0.20, 0.17, -1.26, 0.34, 0.02, seg_u=24, seg_v=18),
            make_tube([[-0.56, 0.38, 0.0], [-0.98, 0.35, 0.01]], radius=0.032)
        ])},
        {"name": "Left_Ovary", "color": "#f59e0b", "mesh": merge_parts([
            make_sphere(0.28, 0.20, 0.17, 1.26, 0.34, 0.02, seg_u=24, seg_v=18),
            make_tube([[0.56, 0.38, 0.0], [0.98, 0.35, 0.01]], radius=0.032)
        ])},
        {"name": "Fallopian_Tubes", "color": "#f472b6", "mesh": merge_parts([
            make_tube([[-0.42, 0.72, 0.0], [-0.88, 0.92, 0.02], [-1.32, 0.78, 0.03], [-1.42, 0.54, 0.03]], radius=0.08, taper=1.45),
            make_tube([[0.42, 0.72, 0.0], [0.88, 0.92, 0.02], [1.32, 0.78, 0.03], [1.42, 0.54, 0.03]], radius=0.08, taper=1.45),
            # Fimbriae finger-like projections cupping both ovaries
            *[make_tube([[-1.40, 0.54, 0.03], [-1.44 + 0.16*math.cos(a), 0.38, 0.03 + 0.12*math.sin(a)]], radius=0.028, taper=0.5) for a in [0.0, 1.2, 2.4, 3.6, 4.8]],
            *[make_tube([[1.40, 0.54, 0.03], [1.44 + 0.16*math.cos(a), 0.38, 0.03 + 0.12*math.sin(a)]], radius=0.028, taper=0.5) for a in [0.0, 1.2, 2.4, 3.6, 4.8]]
        ])},
        {"name": "Uterus", "color": "#e11d48", "mesh": merge_parts([
            # Sculpted inverted pear-shaped uterus (fundus + smooth tapered body)
            make_sphere(0.62, 0.52, 0.42, 0.0, 0.56, 0.0, seg_u=26, seg_v=20),
            make_cylinder(0.56, 0.28, 0.72, 0.0, 0.08, 0.0, seg=26),
            make_sphere(0.32, 0.22, 0.28, 0.0, -0.28, 0.0, seg_u=22, seg_v=16)
        ])},
        {"name": "Cervix", "color": "#c084fc", "mesh": merge_parts([
            make_cylinder(0.28, 0.22, 0.34, 0.0, -0.58, 0.0, seg=24),
            make_sphere(0.26, 0.12, 0.24, 0.0, -0.74, 0.0, seg_u=20, seg_v=14)
        ])},
        {"name": "Vagina", "color": "#fb7185", "mesh": merge_parts([
            make_cylinder(0.23, 0.27, 0.94, 0.0, -1.24, 0.0, seg=24),
            make_sphere(0.26, 0.08, 0.26, 0.0, -1.02, 0.0, seg_u=20, seg_v=14),
            make_sphere(0.27, 0.08, 0.27, 0.0, -1.32, 0.0, seg_u=20, seg_v=14)
        ])},
    ]))

    # 10. Complete 3D Bisexual Flower (8 separated meshes)
    results.append(write_glb("flower_complete.glb", "Complete Bisexual Flower", [
        {"name": "Pedicel_Stalk", "color": "#15803d", "mesh": make_cylinder(0.11, 0.12, 1.25, 0.0, -1.35, 0.0)},
        {"name": "Thalamus_Receptacle", "color": "#22c55e", "mesh": make_sphere(0.42, 0.26, 0.42, 0.0, -0.68, 0.0)},
        {"name": "Sepals_Calyx", "color": "#16a34a", "mesh": merge_parts([
            rotate_mesh(*make_sphere(0.22, 0.56, 0.08, 0.0, 0.0, 0.0)[:2], 0.95, a, 0.0)[:2] + (make_sphere(0.22, 0.56, 0.08)[2],)
            for a in []
        ] if False else [
            (lambda a: (
                rotate_mesh(make_sphere(0.20, 0.52, 0.07)[0], make_sphere(0.20, 0.52, 0.07)[1], 0.95, a, 0.0)[0] + np.array([0.55*math.sin(a), -0.58, 0.55*math.cos(a)], dtype=np.float32),
                rotate_mesh(make_sphere(0.20, 0.52, 0.07)[0], make_sphere(0.20, 0.52, 0.07)[1], 0.95, a, 0.0)[1],
                make_sphere(0.20, 0.52, 0.07)[2]
            ))(i * 2 * math.pi / 5)
            for i in range(5)
        ])},
        {"name": "Petals_Corolla", "color": "#f43f5e", "mesh": merge_parts([
            (lambda a: (
                rotate_mesh(make_sphere(0.48, 0.92, 0.09)[0], make_sphere(0.48, 0.92, 0.09)[1], 0.52, a, 0.0)[0] + np.array([0.78*math.sin(a), 0.15, 0.78*math.cos(a)], dtype=np.float32),
                rotate_mesh(make_sphere(0.48, 0.92, 0.09)[0], make_sphere(0.48, 0.92, 0.09)[1], 0.52, a, 0.0)[1],
                make_sphere(0.48, 0.92, 0.09)[2]
            ))(i * 2 * math.pi / 5 + 0.31)
            for i in range(5)
        ])},
        {"name": "Filament", "color": "#fde047", "mesh": merge_parts([
            make_tube([[0.22*math.cos(a), -0.45, 0.22*math.sin(a)], [0.46*math.cos(a), 0.22, 0.46*math.sin(a)], [0.52*math.cos(a), 0.82, 0.52*math.sin(a)]], radius=0.04)
            for a in [i * 2 * math.pi / 6 for i in range(6)]
        ])},
        {"name": "Anther", "color": "#f59e0b", "mesh": merge_parts([
            make_sphere(0.14, 0.18, 0.10, 0.52*math.cos(a), 0.92, 0.52*math.sin(a))
            for a in [i * 2 * math.pi / 6 for i in range(6)]
        ])},
        {"name": "Stigma_Style", "color": "#a855f7", "mesh": merge_parts([
            make_cylinder(0.08, 0.10, 1.05, 0.0, 0.45, 0.0),
            make_sphere(0.22, 0.14, 0.22, 0.0, 1.02, 0.0)
        ])},
        {"name": "Ovary", "color": "#4ade80", "mesh": make_sphere(0.36, 0.42, 0.36, 0.0, -0.25, 0.0)},
    ]))

    # 11. GENUINE Flower Longitudinal Section (L.S.) (8 separated meshes — cut open vertically!)
    results.append(write_glb("flower_ls.glb", "Longitudinal Section (L.S.) of Flower", [
        {"name": "Cut_Thalamus_LS", "color": "#16a34a", "mesh": merge_parts([
            make_cylinder(0.10, 0.11, 1.10, 0.0, -1.35, -0.05),
            make_sphere(0.46, 0.28, 0.24, 0.0, -0.68, -0.10)
        ])},
        {"name": "Cut_Sepals_LS", "color": "#22c55e", "mesh": merge_parts([
            make_tube([[-0.30, -0.65, -0.08], [-0.85, -0.52, -0.05], [-1.18, -0.28, 0.0]], radius=0.08),
            make_tube([[0.30, -0.65, -0.08], [0.85, -0.52, -0.05], [1.18, -0.28, 0.0]], radius=0.08)
        ])},
        {"name": "Cut_Petals_LS", "color": "#fb7185", "mesh": merge_parts([
            make_tube([[-0.34, -0.52, -0.12], [-0.95, 0.15, -0.10], [-1.25, 0.92, -0.04]], radius=0.14),
            make_tube([[0.34, -0.52, -0.12], [0.95, 0.15, -0.10], [1.25, 0.92, -0.04]], radius=0.14),
            make_sphere(0.62, 0.95, 0.08, 0.0, 0.28, -0.42)
        ])},
        {"name": "Stamen_Anther_Filament", "color": "#f59e0b", "mesh": merge_parts([
            make_tube([[-0.35, -0.45, 0.0], [-0.62, 0.22, 0.04], [-0.68, 0.85, 0.05]], radius=0.045),
            make_sphere(0.16, 0.20, 0.12, -0.68, 0.96, 0.05),
            make_tube([[0.35, -0.45, 0.0], [0.62, 0.22, 0.04], [0.68, 0.85, 0.05]], radius=0.045),
            make_sphere(0.16, 0.20, 0.12, 0.68, 0.96, 0.05)
        ])},
        {"name": "Cut_Stigma_Style_LS", "color": "#c084fc", "mesh": merge_parts([
            make_box(0.24, 1.05, 0.14, 0.0, 0.52, -0.08),
            make_sphere(0.28, 0.14, 0.18, 0.0, 1.10, -0.04)
        ])},
        {"name": "Cut_Ovary_Wall_LS", "color": "#4ade80", "mesh": make_sphere(
            0.46, 0.54, 0.38, 0.0, -0.18, -0.06, phi_start=math.pi, phi_len=math.pi
        )},
        {"name": "Ovules_Embryo_Sac", "color": "#fde047", "mesh": merge_parts([
            make_sphere(0.13, 0.11, 0.11, -0.16, -0.04, 0.08),
            make_sphere(0.13, 0.11, 0.11, 0.16, -0.04, 0.08),
            make_sphere(0.13, 0.11, 0.11, -0.15, -0.30, 0.08),
            make_sphere(0.13, 0.11, 0.11, 0.15, -0.30, 0.08)
        ])},
        {"name": "Pollen_Tube_LS", "color": "#38bdf8", "mesh": merge_parts([
            make_sphere(0.08, 0.08, 0.08, 0.06, 1.24, 0.04),
            make_tube([[0.06, 1.20, 0.04], [0.02, 0.65, 0.05], [0.0, 0.10, 0.06], [0.12, -0.04, 0.12]], radius=0.032)
        ])},
    ]))

    # 12. GENUINE Flower Transverse Section (T.S.) (6 separated meshes — horizontal cross-section!)
    results.append(write_glb("flower_ts.glb", "Transverse Section (T.S.) of Ovary & Anther", [
        {"name": "Ovary_Wall_TS", "color": "#22c55e", "mesh": make_cylinder(1.20, 1.20, 0.34, -0.55, 0.0, 0.0, seg=28)},
        {"name": "Five_Locules_Septa_TS", "color": "#14532d", "mesh": merge_parts([
            (lambda a: (
                rotate_mesh(make_box(0.08, 0.38, 1.05)[0], make_box(0.08, 0.38, 1.05)[1], 0.0, a, 0.0)[0] + np.array([-0.55 + 0.52*math.sin(a), 0.02, 0.52*math.cos(a)], dtype=np.float32),
                rotate_mesh(make_box(0.08, 0.38, 1.05)[0], make_box(0.08, 0.38, 1.05)[1], 0.0, a, 0.0)[1],
                make_box(0.08, 0.38, 1.05)[2]
            ))(i * 2 * math.pi / 5)
            for i in range(5)
        ])},
        {"name": "Central_Placenta_TS", "color": "#86efac", "mesh": make_cylinder(0.24, 0.24, 0.40, -0.55, 0.02, 0.0)},
        {"name": "Ovules_CrossSection_TS", "color": "#fde047", "mesh": merge_parts([
            make_sphere(0.18, 0.20, 0.18, -0.55 + 0.56*math.sin(a), 0.06, 0.56*math.cos(a))
            for a in [i * 2 * math.pi / 5 + 0.31 for i in range(5)]
        ])},
        {"name": "Anther_Four_Lobes_TS", "color": "#f59e0b", "mesh": merge_parts([
            make_cylinder(0.32, 0.32, 0.36, 1.35 + dx, 0.0, dz)
            for dx, dz in [(-0.26, -0.22), (0.26, -0.22), (-0.26, 0.22), (0.26, 0.22)]
        ])},
        {"name": "Pollen_Sacs_TS", "color": "#fef08a", "mesh": merge_parts([
            make_sphere(0.14, 0.22, 0.14, 1.35 + dx, 0.08, dz)
            for dx, dz in [(-0.26, -0.22), (0.26, -0.22), (-0.26, 0.22), (0.26, 0.22)]
        ])},
    ]))

    # 13. Pollen Germination & Fertilisation (8 separated meshes)
    results.append(write_glb("pollen_germination.glb", "Pollen Germination & Fertilisation in Flower", [
        {"name": "Pollen_Grain", "color": "#f59e0b", "mesh": make_sphere(0.22, 0.22, 0.22, 0.0, 1.48, 0.05)},
        {"name": "Stigma_Surface", "color": "#ec4899", "mesh": make_sphere(0.65, 0.22, 0.42, 0.0, 1.18, 0.0)},
        {"name": "Style_Canal", "color": "#f472b6", "alpha": 0.55, "mesh": make_cylinder(0.28, 0.32, 1.45, 0.0, 0.38, 0.0)},
        {"name": "Pollen_Tube", "color": "#38bdf8", "mesh": make_tube(
            [[0.0, 1.35, 0.05], [0.02, 0.72, 0.06], [0.0, 0.02, 0.06], [-0.08, -0.68, 0.06], [0.0, -1.08, 0.05]], radius=0.06
        )},
        {"name": "Male_Gametes", "color": "#2563eb", "mesh": merge_parts([
            make_sphere(0.085, 0.085, 0.085, 0.0, -0.35, 0.08),
            make_sphere(0.085, 0.085, 0.085, -0.04, -0.62, 0.08)
        ])},
        {"name": "Ovary_Chamber", "color": "#22c55e", "alpha": 0.45, "mesh": make_sphere(0.88, 0.76, 0.62, 0.0, -0.95, 0.0)},
        {"name": "Ovule_Micropyle", "color": "#a3e635", "alpha": 0.65, "mesh": make_sphere(0.50, 0.46, 0.40, 0.0, -0.98, 0.0)},
        {"name": "Egg_Cell_Female_Gamete", "color": "#ef4444", "mesh": make_sphere(0.16, 0.16, 0.16, 0.0, -1.12, 0.05)},
    ]))

    # 14. 3D Plant Cell (8 separated meshes — CRISP OPEN-FRONT CUTAWAY, zero front fog!)
    results.append(write_glb("plant_cell.glb", "3D Plant Cell Structure (Cutaway)", [
        {"name": "Cell_Wall", "color": "#15803d", "mesh": make_cutaway_box(2.90, 2.06, 1.35, 0.0, 0.0, -0.05, thick=0.14)},
        {"name": "Cell_Membrane", "color": "#86efac", "mesh": make_cutaway_box(2.60, 1.78, 1.16, 0.0, 0.0, -0.02, thick=0.07)},
        {"name": "Central_Vacuole", "color": "#38bdf8", "mesh": make_sphere(0.84, 0.56, 0.38, -0.32, -0.06, 0.08, seg_u=24, seg_v=18)},
        {"name": "Cell_Nucleus", "color": "#7c3aed", "mesh": merge_parts([
            make_sphere(0.38, 0.38, 0.34, 0.80, 0.34, 0.12, seg_u=24, seg_v=18),
            make_sphere(0.14, 0.14, 0.14, 0.84, 0.36, 0.38, seg_u=18, seg_v=12)
        ])},
        {"name": "Chloroplasts", "color": "#22c55e", "mesh": merge_parts([
            make_sphere(0.26, 0.13, 0.14, -0.92, 0.62, 0.22, seg_u=20, seg_v=14),
            make_sphere(0.26, 0.13, 0.14, -0.86, -0.58, 0.22, seg_u=20, seg_v=14),
            make_sphere(0.26, 0.13, 0.14, 0.18, 0.66, 0.20, seg_u=20, seg_v=14),
            make_sphere(0.26, 0.13, 0.14, 0.72, -0.52, 0.22, seg_u=20, seg_v=14)
        ])},
        {"name": "Mitochondria", "color": "#f97316", "mesh": merge_parts([
            make_sphere(0.24, 0.12, 0.12, 0.18, -0.60, 0.24, seg_u=20, seg_v=14),
            make_sphere(0.24, 0.12, 0.12, -0.44, 0.66, 0.20, seg_u=20, seg_v=14)
        ])},
        {"name": "Endoplasmic_Reticulum", "color": "#ec4899", "mesh": merge_parts([
            make_tube([[0.42, 0.52, 0.16], [0.46, 0.12, 0.26], [0.80, -0.10, 0.24], [1.14, 0.14, 0.18]], radius=0.055),
            make_tube([[0.50, 0.66, 0.14], [0.82, 0.74, 0.18], [1.12, 0.52, 0.16]], radius=0.05)
        ])},
        {"name": "Cytoplasm_Matrix", "color": "#fde047", "mesh": make_box(2.42, 1.62, 0.10, 0.0, 0.0, -0.46)},
    ]))

    # 15. 3D Animal Cell (7 separated meshes — CRISP OPEN-FRONT HEMISPHERE CUTAWAY!)
    results.append(write_glb("animal_cell.glb", "3D Animal Cell Structure (Cutaway)", [
        {"name": "Cell_Membrane", "color": "#38bdf8", "mesh": make_sphere(1.56, 1.26, 1.05, 0.0, 0.0, -0.05, seg_u=28, seg_v=22, phi_start=math.pi, phi_len=math.pi)},
        {"name": "Cell_Nucleus", "color": "#7c3aed", "mesh": make_sphere(0.46, 0.44, 0.36, 0.0, 0.08, 0.06, seg_u=24, seg_v=18, phi_start=math.pi, phi_len=math.pi)},
        {"name": "Nucleolus", "color": "#f43f5e", "mesh": make_sphere(0.18, 0.18, 0.18, 0.0, 0.08, 0.14, seg_u=20, seg_v=14)},
        {"name": "Mitochondria", "color": "#f97316", "mesh": merge_parts([
            make_sphere(0.28, 0.14, 0.14, -0.82, 0.44, 0.18, seg_u=20, seg_v=14),
            make_sphere(0.28, 0.14, 0.14, 0.84, -0.34, 0.18, seg_u=20, seg_v=14),
            make_sphere(0.26, 0.13, 0.13, -0.54, -0.58, 0.16, seg_u=20, seg_v=14)
        ])},
        {"name": "Golgi_Apparatus", "color": "#eab308", "mesh": merge_parts([
            make_tube([[0.48, 0.36 + i*0.14, 0.16], [0.76, 0.42 + i*0.14, 0.22], [1.02, 0.34 + i*0.14, 0.16]], radius=0.045) for i in range(4)
        ])},
        {"name": "Endoplasmic_Reticulum", "color": "#ec4899", "mesh": merge_parts([
            make_tube([[-0.56, 0.30, 0.16], [-0.48, -0.14, 0.24], [-0.14, -0.46, 0.22], [0.36, -0.44, 0.20]], radius=0.06),
            make_tube([[-0.42, 0.56, 0.16], [0.0, 0.64, 0.20], [0.40, 0.54, 0.16]], radius=0.055)
        ])},
        {"name": "Lysosomes_Centrosome", "color": "#22c55e", "mesh": merge_parts([
            make_sphere(0.14, 0.14, 0.14, -0.88, -0.14, 0.22),
            make_sphere(0.14, 0.14, 0.14, 0.48, 0.72, 0.18),
            make_cylinder(0.06, 0.06, 0.26, -0.44, 0.68, 0.16, rz=0.7),
            make_cylinder(0.06, 0.06, 0.26, -0.32, 0.72, 0.16, rx=0.7)
        ])},
    ]))

    # 16. Leaf Cross-Section & Stomata (7 separated meshes)
    results.append(write_glb("leaf_stomata.glb", "Leaf Internal Structure & Stomata", [
        {"name": "Upper_Epidermis", "color": "#86efac", "mesh": make_box(2.8, 0.22, 1.4, 0.0, 0.92, 0.0)},
        {"name": "Palisade_Mesophyll", "color": "#16a34a", "mesh": merge_parts([
            make_cylinder(0.16, 0.16, 0.68, -1.05 + i*0.42, 0.44, z)
            for i in range(6) for z in (-0.32, 0.32)
        ])},
        {"name": "Spongy_Mesophyll", "color": "#4ade80", "mesh": merge_parts([
            make_sphere(0.22, 0.20, 0.20, x, y, z)
            for x, y, z in [(-0.95, -0.22, 0.25), (-0.42, -0.30, -0.20), (0.65, -0.22, 0.28), (1.02, -0.32, -0.18), (-0.75, -0.52, -0.25)]
        ])},
        {"name": "Xylem_Phloem_Vascular", "color": "#e11d48", "mesh": merge_parts([
            make_cylinder(0.26, 0.26, 1.35, 0.10, -0.15, 0.0, rx=math.pi/2),
            make_cylinder(0.12, 0.12, 1.42, 0.10, -0.02, 0.0, rx=math.pi/2),
            make_cylinder(0.12, 0.12, 1.42, 0.10, -0.28, 0.0, rx=math.pi/2)
        ])},
        {"name": "Lower_Epidermis", "color": "#86efac", "mesh": merge_parts([
            make_box(1.05, 0.22, 1.4, -0.88, -0.88, 0.0),
            make_box(1.05, 0.22, 1.4, 0.88, -0.88, 0.0)
        ])},
        {"name": "Guard_Cells", "color": "#15803d", "mesh": merge_parts([
            make_sphere(0.18, 0.16, 0.48, -0.24, -0.92, 0.0),
            make_sphere(0.18, 0.16, 0.48, 0.24, -0.92, 0.0)
        ])},
        {"name": "Stomatal_Pore", "color": "#38bdf8", "alpha": 0.72, "mesh": make_cylinder(0.12, 0.12, 0.36, 0.0, -0.92, 0.0)},
    ]))

    # 17. Seed Structure & Germination (5 separated meshes)
    results.append(write_glb("seed_germination.glb", "Dicot Seed Structure & Germination", [
        {"name": "Seed_Coat_Testa", "color": "#92400e", "alpha": 0.62, "mesh": make_sphere(0.95, 0.68, 0.56, 0.0, 0.0, -0.10)},
        {"name": "Cotyledons", "color": "#fde047", "mesh": merge_parts([
            make_sphere(0.75, 0.52, 0.24, -0.08, 0.05, 0.22),
            make_sphere(0.75, 0.52, 0.24, -0.08, 0.05, -0.22)
        ])},
        {"name": "Plumule_Shoot", "color": "#22c55e", "mesh": merge_parts([
            make_tube([[0.32, 0.12, 0.0], [0.58, 0.65, 0.0], [0.72, 1.15, 0.0]], radius=0.08),
            make_sphere(0.26, 0.12, 0.10, 0.92, 1.18, 0.0),
            make_sphere(0.26, 0.12, 0.10, 0.52, 1.24, 0.0)
        ])},
        {"name": "Radicle_Root", "color": "#f59e0b", "mesh": make_tube(
            [[0.32, -0.10, 0.0], [0.46, -0.65, 0.0], [0.35, -1.25, 0.0], [0.42, -1.65, 0.0]], radius=0.09, taper=0.35
        )},
        {"name": "Hypocotyl_Axis", "color": "#84cc16", "mesh": make_cylinder(0.09, 0.09, 0.42, 0.32, 0.0, 0.0)},
    ]))

    # 18. Asexual Reproduction in Organisms (5 sculpted recognizable 3D organisms!)
    results.append(write_glb("asexual_reproduction.glb", "Asexual Reproduction (Amoeba, Hydra, Planaria, Rhizopus, Bryophyllum)", [
        {"name": "Amoeba_Binary_Fission", "color": "#38bdf8", "mesh": merge_parts([
            # Dividing Amoeba with organic pseudopodia lobes & two nuclei
            make_sphere(0.38, 0.32, 0.22, -1.92, 0.40, 0.0),
            make_sphere(0.38, 0.32, 0.22, -1.30, 0.40, 0.0),
            make_sphere(0.18, 0.12, 0.14, -1.61, 0.40, 0.0),
            make_sphere(0.18, 0.12, 0.12, -2.28, 0.56, 0.04),
            make_sphere(0.16, 0.12, 0.12, -2.22, 0.18, -0.04),
            make_sphere(0.18, 0.12, 0.12, -0.94, 0.58, 0.04),
            make_sphere(0.16, 0.12, 0.12, -1.00, 0.16, -0.04),
            make_sphere(0.11, 0.11, 0.11, -1.92, 0.40, 0.20),
            make_sphere(0.11, 0.11, 0.11, -1.30, 0.40, 0.20)
        ])},
        {"name": "Hydra_Budding", "color": "#22c55e", "mesh": merge_parts([
            # Hydra polyp column + basal disc + 6 curving tentacles + daughter bud with tiny tentacles
            make_sphere(0.24, 0.08, 0.24, -0.58, -0.46, 0.0),
            make_tube([[-0.58, -0.44, 0.0], [-0.56, 0.12, 0.02], [-0.58, 0.72, 0.0]], radius=0.14, taper=0.85),
            *[make_tube([[-0.58, 0.70, 0.0], [-0.58 + 0.22*math.cos(a), 0.96, 0.22*math.sin(a)], [-0.58 + 0.42*math.cos(a), 1.12, 0.42*math.sin(a)]], radius=0.032, taper=0.45) for a in [i * math.pi / 3 for i in range(6)]],
            make_tube([[-0.48, -0.02, 0.02], [-0.24, 0.08, 0.04], [-0.14, 0.26, 0.04]], radius=0.075, taper=0.75),
            *[make_tube([[-0.14, 0.26, 0.04], [-0.14 + 0.14*math.cos(a), 0.42, 0.04 + 0.14*math.sin(a)]], radius=0.02, taper=0.4) for a in [0.4, 2.0, 3.6, 5.2]]
        ])},
        {"name": "Planaria_Regeneration", "color": "#f59e0b", "mesh": merge_parts([
            # Arrow-head with 2 eyespots + middle trunk + pointed regenerating tail
            make_sphere(0.26, 0.28, 0.09, 0.36, 0.86, 0.0),
            make_sphere(0.05, 0.05, 0.05, 0.28, 0.92, 0.09),
            make_sphere(0.05, 0.05, 0.05, 0.44, 0.92, 0.09),
            make_sphere(0.24, 0.30, 0.09, 0.36, 0.26, 0.0),
            make_tube([[0.36, -0.14, 0.0], [0.36, -0.44, 0.0], [0.36, -0.72, 0.0]], radius=0.18, taper=0.15)
        ])},
        {"name": "Rhizopus_Spore_Formation", "color": "#a855f7", "mesh": merge_parts([
            # Stolon hyphae + rhizoids + sporangiophore stalk + bursting sporangium + floating spores
            make_tube([[0.82, -0.45, 0.0], [1.18, -0.42, 0.0], [1.54, -0.46, 0.0]], radius=0.038),
            *[make_tube([[1.18, -0.42, 0.0], [1.18 + dx, -0.68, dz]], radius=0.022, taper=0.4) for dx, dz in [(-0.18, 0.08), (0.0, -0.14), (0.18, 0.08)]],
            make_tube([[1.18, -0.42, 0.0], [1.16, 0.18, 0.02], [1.18, 0.68, 0.0]], radius=0.048, taper=0.75),
            make_sphere(0.26, 0.26, 0.26, 1.18, 0.78, 0.0, seg_u=22, seg_v=16),
            *[make_sphere(0.055, 0.055, 0.055, 1.18 + dx, 0.96 + dy, dz) for dx, dy, dz in [(0.32, 0.08, 0.10), (-0.28, 0.14, -0.08), (0.12, 0.28, 0.06), (-0.10, 0.26, 0.14), (0.36, -0.06, -0.10)]]
        ])},
        {"name": "Bryophyllum_Leaf_Buds", "color": "#10b981", "mesh": merge_parts([
            # Sculpted fleshy veined leaf + 6 notch-mounted miniature plantlets with tiny leaves
            make_sphere(0.46, 0.82, 0.07, 2.02, 0.14, 0.0, seg_u=22, seg_v=16),
            make_tube([[2.02, -0.78, 0.0], [2.02, 0.82, 0.02]], radius=0.032, taper=0.5),
            *[make_sphere(0.10, 0.14, 0.09, 2.02 + dx, dy, 0.07) for dx, dy in [(-0.44, 0.46), (0.44, 0.46), (-0.48, 0.08), (0.48, 0.08), (-0.38, -0.30), (0.38, -0.30)]],
            *[make_tube([[2.02 + dx, dy - 0.08, 0.06], [2.02 + dx * 1.12, dy - 0.24, 0.08]], radius=0.016) for dx, dy in [(-0.44, 0.46), (0.44, 0.46), (-0.48, 0.08), (0.48, 0.08)]]
        ])},
    ]))

    # 19. Mendel's Monohybrid Cross & Heredity (6 detailed leafy 3D pea plants + Punnett Square!)
    results.append(write_glb("mendel_heredity.glb", "Mendel Monohybrid Cross (TT x tt -> F1 -> F2 3:1)", [
        {"name": "Parent_Tall_TT", "color": "#16a34a", "mesh": make_pea_plant(-1.72, -0.45, -0.45, height=1.68, leaves=5)},
        {"name": "Parent_Dwarf_tt", "color": "#84cc16", "mesh": make_pea_plant(-0.82, -0.45, -0.45, height=0.68, leaves=2)},
        {"name": "F1_Hybrid_Tt", "color": "#22c55e", "mesh": make_pea_plant(0.08, -0.45, -0.45, height=1.60, leaves=5)},
        {"name": "F2_Tall_TT_Tt", "color": "#10b981", "mesh": merge_parts([
            make_pea_plant(0.88 + i * 0.44, -0.45, -0.45, height=1.52, leaves=4) for i in range(3)
        ])},
        {"name": "F2_Dwarf_tt", "color": "#facc15", "mesh": make_pea_plant(2.26, -0.45, -0.45, height=0.64, leaves=2)},
        {"name": "Punnett_Square_Board", "color": "#38bdf8", "mesh": merge_parts([
            make_box(1.58, 0.08, 1.48, 0.0, -0.88, 0.78),
            make_box(0.58, 0.14, 0.56, -0.36, -0.78, 0.45),
            make_box(0.58, 0.14, 0.56, 0.36, -0.78, 0.45),
            make_box(0.58, 0.14, 0.56, -0.36, -0.78, 1.12),
            make_box(0.58, 0.14, 0.56, 0.36, -0.78, 1.12)
        ])},
    ]))

    total_kb = 0
    for path, mesh_cnt, size in results:
        total_kb += size / 1024.0
        print(f"BUILT {os.path.basename(path):30s} | meshes={mesh_cnt:2d} | {size/1024:6.1f} KB")
    print(f"\nGenerated {len(results)} multi-mesh glTF 2.0 .glb models ({total_kb:.1f} KB total) in {OUT_DIR}")


if __name__ == "__main__":
    build_all()
