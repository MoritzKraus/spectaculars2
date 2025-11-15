// ----- Automatic Intro Guide -----
// Script name: Welcome.js
// Plays a welcome, a breathing exercise, and ends with "Let's start."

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

// ----- 1. INITIALIZATION -----

function initialize() {
    var sceneObject = script.getSceneObject();
    
    // Create the AudioComponent on our object
    audioComponent = sceneObject.createComponent("AudioComponent");
    audioComponent.isSpatial = true; // Make it 3D audio

    // Start the entire sequence after a 2-second delay
    script.delayedExecute(playWelcome, 2.0); 
}

// ----- 2. THE AUDIO SEQUENCE -----

// Each function plays one clip and schedules the next one.

function playWelcome() {
    playClip(script.welcomeAudio, playLetsBreathe, script.delayAfterWelcome);
}

// --- Breathing Exercise ---
function playLetsBreathe() {
    playClip(script.letsBreatheAudio, playBreathIn1, 1.0);
}

function playBreathIn1() {
    playClip(script.breathInAudio, playBreathOut1, 3.0); // 3 sec pause
}

function playBreathOut1() {
    playClip(script.breathOutAudio, playBreathIn2, 3.0); // 3 sec pause
}

function playBreathIn2() {
    playClip(script.breathInAudio, playBreathOut2, 3.0); // 3 sec pause (re-using clip)
}

function playBreathOut2() {
    // This plays the last breath out and schedules "Let's start"
    playClip(script.breathOutAudio, playLetsStart, 3.0); // 3 sec pause (re-using clip)
}

// --- End of Sequence ---
function playLetsStart() {
    // This plays the final clip and sets the
    // next function to 'null' to end the sequence.
    playClip(script.letsStartAudio, null, 0); 
}


// --- Helper Function ---
// A clean way to play a clip and schedule the next one
function playClip(audioTrack, nextFunction, delay) {
    if (!audioTrack) {
        print("ERROR: An audio track is not linked.");
        return;
    }
    
    audioComponent.audioTrack = audioTrack;
    audioComponent.play(1); // Play once
    
    // If there is a "nextFunction", schedule it
    if (nextFunction) {
        script.delayedExecute(nextFunction, delay);
    }
}

// ----- THIS IS THE FIX -----
// We bind our initialize function to the "Start" event
// instead of the "Awake" event to work around the bug.
script.createEvent("OnStartEvent").bind(initialize);