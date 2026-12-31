//! WebKitGTK does not repaint a transparent window right with NVIDIA's driver: it flashes, and parts of it
//! show the desktop. There the window is opaque, and stays square. See docs/ui/window.md.

use std::env;
use std::path::Path;

/// `1` or `0` forces a transparent window or an opaque one, for testing.
const FORCE: &str = "{{ENV}}_TRANSPARENT";
const RENDERER: &str = "WEBKIT_DISABLE_DMABUF_RENDERER";

/// Call first in `main`, while there is one thread. Returns whether the window can be transparent.
pub fn prepare() -> bool {
    let nvidia = Path::new("/proc/driver/nvidia/version").exists();
    if nvidia && env::var_os(RENDERER).is_none() {
        // The window can stay blank otherwise.
        // SAFETY: no other thread exists yet.
        unsafe { env::set_var(RENDERER, "1") };
    }
    transparent(nvidia, env::var(FORCE).ok().as_deref())
}

fn transparent(nvidia: bool, force: Option<&str>) -> bool {
    match force {
        Some("1") => true,
        Some("0") => false,
        _ => !nvidia,
    }
}

#[cfg(test)]
mod tests {
    use super::transparent;

    #[test]
    fn nvidia_gets_an_opaque_window_unless_forced() {
        assert!(transparent(false, None) && !transparent(true, None));
        assert!(transparent(true, Some("1")) && !transparent(false, Some("0")));
    }
}
