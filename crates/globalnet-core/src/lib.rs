use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum OperatingMode {
    Demo,
    Local,
    Direct,
    Relay,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SharingSession {
    pub approved: bool,
    pub device_id: String,
    pub max_kbps: u32,
}

impl SharingSession {
    pub fn authorized(device_id: impl Into<String>, max_kbps: u32) -> Self {
        Self { approved: true, device_id: device_id.into(), max_kbps }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn demo_is_distinct_from_real_modes() {
        assert_ne!(OperatingMode::Demo, OperatingMode::Local);
    }

    #[test]
    fn session_requires_explicit_authorization() {
        let session = SharingSession::authorized("device-1", 10_000);
        assert!(session.approved);
    }
}
