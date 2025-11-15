// ----- Breathing Scaler -----
// This script makes the object it's on smoothly
// scale up and down, like a calm breath.

// @input float minScale = 1.0
// @input float maxScale = 2.0
// @input float speed = 0.5 // Lower number = slower breath

// We'll store the object's transform here
var transform;
var baseScale;

// This function runs once at the start
function initialize() {
    // Get the transform component of our object
    transform = script.getSceneObject().getTransform();
    baseScale = transform.getLocalScale();

    // Bind our "onUpdate" function to run on every frame
    script.createEvent("UpdateEvent").bind(onUpdate);
}

// This function runs every frame
function onUpdate(eventData) {
    // 1. Get the current time. This drives the animation.
    var time = getTime();
    
    // 2. Use Math.sin() to create a smooth wave.
    // It oscillates between -1.0 and 1.0.
    var sinValue = Math.sin(time * script.speed);
    
    // 3. Normalize the wave.
    // We change the range from (-1 to 1) to (0 to 1).
    var normalizedValue = (sinValue + 1.0) / 2.0;
    
    // 4. Interpolate between min and max scale.
    // This maps our 0-1 value to our desired scale range.
    var currentScale = lerp(script.minScale, script.maxScale, normalizedValue);
    
    // 5. Apply the new scale to the object
    transform.setLocalScale(baseScale.uniformScale(currentScale));
}

// A helper function for linear interpolation (lerp)
function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Bind the initialize function to the "StartEvent"
script.createEvent("OnStartEvent").bind(initialize);