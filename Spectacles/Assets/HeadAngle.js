/**
 * Posture Monitor for Lens Studio
 * Monitors head pitch angle (Y-axis - up/down) and triggers when looking down too long
 * 
 * @input Component.Text warningTextComponent
 * @input float pitchThreshold = 20.0 {"widget":"slider", "min":5.0, "max":45.0, "step":1.0}
 * @input float triggerDuration = 5.0 {"widget":"slider", "min":1.0, "max":30.0, "step":0.5}
 * @input bool sendToBackend = true
 * @input string backendUrl = "http://localhost:5000/api/posture"
 * @input int sendInterval = 30 {"widget":"slider", "min":1, "max":120, "step":1}
 * @input bool enableLogging = false
 */

// Global state
var state = {
    pitchAngle: 0.0,
    isLookingDown: false,
    downDuration: 0.0,
    lastUpdateTime: 0.0,
    lastSentFrame: 0,
    frameCount: 0,
    triggerActive: false,
    hasTriggered: false  // Track if trigger has fired for this session
};

// Head tracking reference - Transform from Camera or object with DeviceTracking
var headTransform = null;

// Initialize
function initialize() {
    if (!global.scene) {
        print("WARNING: HeadAngle - global.scene not available");
        return;
    }
    
    // Method 1: Find Camera object (most common - DeviceTracking is usually on Camera)
    try {
        // Try by name first
        var camera = global.scene.getRoot().findChildByName("Camera");
        
        // If not found by name, search for object with Camera component
        if (!camera) {
            var root = global.scene.getRoot();
            var allObjects = root.getDescendants();
            for (var i = 0; i < allObjects.length; i++) {
                var obj = allObjects[i];
                var cameraComponent = obj.getComponent("Component.Camera");
                if (cameraComponent) {
                    camera = obj;
                    break;
                }
            }
        }
        
        if (camera) {
            // Check if Camera has DeviceTracking component
            var deviceTracking = camera.getComponent("Component.DeviceTracking");
            if (deviceTracking) {
                headTransform = camera.getTransform();
                print("PostureMonitor: Using Camera transform with DeviceTracking");
            } else {
                // Camera exists but no DeviceTracking - still try to use it
                // DeviceTracking might be on a parent object or the transform is still updated
                headTransform = camera.getTransform();
                print("PostureMonitor: Using Camera transform (DeviceTracking may be elsewhere)");
            }
        }
    } catch (e) {
        if (script.enableLogging) {
            print("PostureMonitor: Error finding Camera - " + e.toString());
        }
    }
    
    // Method 2: Search for any object with DeviceTracking component
    if (!headTransform) {
        try {
            var root = global.scene.getRoot();
            var allObjects = root.getDescendants();
            for (var i = 0; i < allObjects.length; i++) {
                var obj = allObjects[i];
                var deviceTracking = obj.getComponent("Component.DeviceTracking");
                if (deviceTracking) {
                    headTransform = obj.getTransform();
                    print("PostureMonitor: Using object '" + obj.name + "' with DeviceTracking");
                    break;
                }
            }
        } catch (e) {
            if (script.enableLogging) {
                print("PostureMonitor: Error searching for DeviceTracking - " + e.toString());
            }
        }
    }
    
    // Method 3: Try Head component from scene (for face tracking)
    if (!headTransform) {
        try {
            var headObject = global.scene.getRoot().findChildByName("Head");
            if (headObject) {
                headTransform = headObject.getTransform();
                print("PostureMonitor: Using Head object transform");
            }
        } catch (e) {
            // Continue
        }
    }
    
    if (!headTransform) {
        print("WARNING: PostureMonitor - Head tracking not available. Make sure DeviceTracking is enabled on Camera or another object in Lens Studio.");
    } else {
        print("PostureMonitor initialized successfully");
    }
    
    state.lastUpdateTime = getTime();
}

// Initialize on script load
initialize();

/**
 * Trigger function called when user looks down for too long
 * Override this or connect to your trigger mechanism
 */
function onTrigger() {
    // This is called when pitch threshold is exceeded for triggerDuration
    print("[PostureMonitor] TRIGGER: User has been looking down for " + 
          state.downDuration.toFixed(1) + " seconds");
    
    // You can add custom trigger logic here:
    // - Show notification
    // - Play sound
    // - Send alert
    // - Trigger other scripts
    // etc.
}

/**
 * Send pitch angle data to backend
 * @param {number} pitch Pitch angle in degrees (Y-axis)
 * @param {number} downDuration Duration looking down in seconds
 */
function sendToBackend(pitch, downDuration) {
    if (!script.sendToBackend || !script.backendUrl) {
        return;
    }
    
    try {
        var payload = {
            pitch: pitch,
            downDuration: downDuration,
            isLookingDown: state.isLookingDown,
            triggerActive: state.triggerActive,
            timestamp: new Date().toISOString(),
            frame: state.frameCount,
            device: "spectacles"
        };
        
        var options = {
            headers: { "Content-Type": "application/json" }
        };
        
        global.http.post(
            script.backendUrl,
            JSON.stringify(payload),
            options,
            function(response) {
                if (script.enableLogging) {
                    print("[PostureMonitor] Sent pitch data to backend. Response: " + response);
                }
            }
        );
    } catch (error) {
        print("[PostureMonitor] Error sending to backend: " + error.toString());
    }
}

/**
 * Update warning text display
 */
function updateWarningDisplay() {
    if (!script.warningTextComponent) {
        return;
    }
    
    if (state.triggerActive) {
        var duration = state.downDuration.toFixed(1);
        var message = "⚠️ Look Up! You've been looking down for " + duration + "s";
        
        // Make warning more urgent if duration is very long
        if (state.downDuration > script.triggerDuration * 2) {
            message = "🚨 URGENT: Look Up Now! (" + duration + "s)";
        }
        
        script.warningTextComponent.text = message;
        
        // Change text color to red
        if (script.warningTextComponent.textFill) {
            script.warningTextComponent.textFill = new vec4(1.0, 0.2, 0.2, 1.0); // Red
        }
    } else {
        script.warningTextComponent.text = "";
    }
}

/**
 * Get head rotation from available tracking method
 * @returns {quat} Rotation quaternion or null
 */
function getHeadRotation() {
    try {
        // Use head transform (from DeviceTracking or Head component)
        if (headTransform) {
            // Try getWorldRotation first (most common)
            if (headTransform.getWorldRotation) {
                return headTransform.getWorldRotation();
            }
            // Fallback to getRotation (local rotation)
            if (headTransform.getRotation) {
                return headTransform.getRotation();
            }
        }
        
    } catch (e) {
        if (script.enableLogging) {
            print("PostureMonitor: Error getting head rotation - " + e.toString());
        }
    }
    
    return null;
}

/**
 * Extract pitch angle (Y-axis rotation) from quaternion
 * @param {quat} rotation Rotation quaternion
 * @returns {number} Pitch angle in degrees (positive = looking down)
 */
function getPitchAngle(rotation) {
    // Extract quaternion components
    var w = rotation.w;
    var x = rotation.x;
    var y = rotation.y;
    var z = rotation.z;
    
    // Calculate pitch (rotation around Y axis) - looking up/down
    var sinp = 2 * (w * y - z * x);
    var pitch;
    if (Math.abs(sinp) >= 1) {
        pitch = Math.sign(sinp) * Math.PI / 2; // Use 90 degrees if out of range
    } else {
        pitch = Math.asin(sinp);
    }
    
    // Convert to degrees
    return pitch * (180.0 / Math.PI);
}

/**
 * Update function called every frame
 */
function onUpdate() {
    if (!headTransform) {
        // Try to reinitialize if head tracking becomes available
        if (state.frameCount % 60 === 0) {
            initialize();
        }
        return;
    }
    
    state.frameCount++;
    var currentTime = getTime();
    var deltaTime = currentTime - state.lastUpdateTime;
    state.lastUpdateTime = currentTime;
    
    // Get head rotation angles
    var rotation = getHeadRotation();
    
    if (!rotation) {
        return;
    }
    
    try {
        // Extract only pitch angle (Y-axis - up/down)
        state.pitchAngle = getPitchAngle(rotation);
        
    } catch (e) {
        if (script.enableLogging) {
            print("PostureMonitor: Error getting pitch angle - " + e.toString());
        }
        return;
    }
    
    // Check if looking down past threshold
    var wasLookingDown = state.isLookingDown;
    state.isLookingDown = state.pitchAngle > script.pitchThreshold;
    
    // Update duration
    if (state.isLookingDown) {
        state.downDuration += deltaTime;
    } else {
        // Reset duration and trigger state when looking up
        state.downDuration = 0.0;
        state.triggerActive = false;
        state.hasTriggered = false;
    }
    
    // Check if trigger should be active (looking down for too long)
    var wasTriggerActive = state.triggerActive;
    state.triggerActive = state.downDuration > script.triggerDuration;
    
    // Trigger once when threshold is exceeded
    if (state.triggerActive && !wasTriggerActive && !state.hasTriggered) {
        onTrigger();
        state.hasTriggered = true;
    }
    
    // Update warning display
    updateWarningDisplay();
    
    // Send to backend periodically
    if (script.sendToBackend && (state.frameCount - state.lastSentFrame) >= script.sendInterval) {
        sendToBackend(state.pitchAngle, state.downDuration);
        state.lastSentFrame = state.frameCount;
    }
    
    // Logging
    if (script.enableLogging && state.frameCount % 60 === 0) {
        print("[PostureMonitor] Pitch: " + state.pitchAngle.toFixed(1) + 
              "°, Down: " + state.downDuration.toFixed(1) + "s" +
              (state.triggerActive ? " [TRIGGERED]" : ""));
    }
}

// Register update callback
var updateEvent = script.createEvent("UpdateEvent");
updateEvent.bind(onUpdate);

// Export API for use in other scripts
script.api.getPitchAngle = function() {
    return state.pitchAngle;
};

script.api.getDownDuration = function() {
    return state.downDuration;
};

script.api.isLookingDown = function() {
    return state.isLookingDown;
};

script.api.isTriggerActive = function() {
    return state.triggerActive;
};

// Allow external scripts to override trigger function
script.api.onTrigger = onTrigger;

