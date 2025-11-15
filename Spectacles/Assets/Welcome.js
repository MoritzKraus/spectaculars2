// ----- Welcome And Tap Guide -----
// Script name: Welcome.js
// Plays the welcome audio automatically, then waits for a tap
// to begin the breathing exercise.

// --- Intro Audio ---
// @input Asset.AudioTrackAsset welcomeAudio
// @input Asset.AudioTrackAsset letsBreatheAudio
// @input Asset.AudioTrackAsset breathInAudio
// @input Asset.AudioTrackAsset breathOutAudio
// @input Asset.AudioTrackAsset letsStartAudio

// --- Timing ---
// @input float delayAfterWelcome = 1.0

// --- Private Variables ---
var audioComponent;
var hasStartedBreathing = false; // Prevents user from tapping twice

// ----- 1. INITIALIZATION -----
// We bind to "StartEvent" to set up and play the welcome
function initialize() {
    var sceneObject = script.getSceneObject();
    
    // Create the AudioComponent
    audioComponent = sceneObject.createComponent("AudioComponent");
    audioComponent.isSpatial = true;


    //script.delayedExecute(playWelcome, 2.0); 
}

// ----- 2. PUBLIC API FUNCTION -----
// This function will be called by the 'Interact' component's 'On Tap' event
script.api.startBreathing = function() {
    // Check if the breathing exercise has already been started
    if (hasStartedBreathing) {
        return; // Do nothing if already tapped
    }
    
    // Lock the tap so it only runs once
    hasStartedBreathing = true; 
    
    print("Tap detected! Starting the breathing exercise.");
    
    // Start the audio sequence
    playLetsBreathe();
};


// ----- 3. THE AUDIO SEQUENCE -----

// This function ONLY plays the welcome clip and then stops.
function playWelcome() {
    playClip(script.welcomeAudio, null, 0); // null = don't schedule anything
    print("Welcome audio played. Waiting for tap.");
}

// --- Breathing Exercise (Starts on Tap) ---
function playLetsBreathe() {
    playClip(script.letsBreatheAudio, playBreathIn1, 1.0);
}

function playBreathIn1() {
    playClip(script.breathInAudio, playBreathOut1, 3.0);
}

function playBreathOut1() {
    playClip(script.breathOutAudio, playBreathIn2, 3.0);
}

function playBreathIn2() {
    playClip(script.breathInAudio, playBreathOut2, 3.0);
}

function playBreathOut2() {
    playClip(script.breathOutAudio, playLetsStart, 3.0);
}

function playLetsStart() {
    playClip(script.letsStartAudio, null, 0); // End of sequence
}


// --- Helper Function ---
function playClip(audioTrack, nextFunction, delay) {
    if (!audioTrack) {
        print("ERROR: An audio track is not linked.");
        return;
    }
    
    audioComponent.audioTrack = audioComponent.audioTrack;
    audioComponent.play(1); // Play once
    
    if (nextFunction) {
        script.delayedExecute(nextFunction, delay);
    }
}

// ----- THIS IS THE FIX -----
// The event is "StartEvent", not "OnStartEvent".
script.createEvent("OnStartEvent").bind(initialize);