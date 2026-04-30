@vertex
fn vs(@builtin(vertex_index) i : u32)
    -> @builtin(position) vec4f {

    var pos = array<vec2f, 3>(
        vec2f(-1.0, -1.0),
        vec2f( 3.0, -1.0),
        vec2f(-1.0,  3.0)
    );

    return vec4f(pos[i], 0.0, 1.0);
}

@fragment
fn fs(@builtin(position) fragCoord: vec4f)
    -> @location(0) vec4f {

    let uv = fragCoord.xy / vec2f(800.0, 600.0);

    let color = vec3f(
        uv.x,
        uv.y,
        1.0 - uv.x
    );

    return vec4f(color, 1.0);
}