// Semi-implicit spring. Small steps keep the motion stable at low frame rates.
#[no_mangle]
pub extern "C" fn step(x:f64, v:f64, goal:f64, dt:f64) -> f64 {
    v + ((goal-x)*390.0-v*25.0)*dt
}
#[no_mangle]
pub extern "C" fn pull(d:f64) -> f64 { 25.0*d/(56.0+d) }
