import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

/**
 * Sequential Audio Button Player - Plays audio files in sequence, then triggers a button, then plays another audio
 * 
 * Setup Instructions:
 * 1. Add this script to a SceneObject
 * 2. Assign three AudioTrackAssets: First Audio, Second Audio, and Third Audio
 * 3. Assign a button to "Trigger Button" to start the sequence
 * 4. Assign a button to "Button To Press" (the button that will be pressed during the sequence)
 * 5. Optionally adjust volume settings
 * 6. The sequence starts when the trigger button is pressed
 */

@component
export class SequentialAudioButtonPlayer extends BaseScriptComponent {
  @ui.separator
  @ui.group_start("Audio Settings")
  @input
  @label("First Audio")
  private firstAudio: AudioTrackAsset;
  
  @input
  @label("Second Audio")
  private secondAudio: AudioTrackAsset;
  
  @input
  @label("Third Audio")
  private thirdAudio: AudioTrackAsset;
  
  @input
  @label("Volume (0-1)")
  private volume: number = 1.0;
  @ui.group_end
  
  @ui.separator
  @ui.group_start("Buttons")
  @input
  @label("Trigger Button (starts sequence)")
  private triggerButton: BaseButton;
  
  @input
  @label("Button To Press (pressed during sequence)")
  private buttonToPress: BaseButton;
  @ui.group_end

  private audioComponent: AudioComponent;
  private currentState: "idle" | "playingFirst" | "playingSecond" | "pressingButton" | "playingThird" | "complete" = "idle";
  private wasPlaying: boolean = false;

  onAwake() {
    // Create AudioComponent on this scene object
    const sceneObject = this.getSceneObject();
    this.audioComponent = sceneObject.createComponent("AudioComponent");
    
    // Set up trigger button to start the sequence
    if (this.triggerButton) {
      this.createEvent("OnStartEvent").bind(() => {
        this.triggerButton.onTriggerUp.add(() => {
          this.startSequence();
        });
      });
    } else {
      print("Warning: No trigger button assigned. Sequence must be started manually via startSequence()");
    }
  }

  onUpdate() {
    // Check if audio finished playing
    const isCurrentlyPlaying = this.audioComponent && this.audioComponent.isPlaying();
    
    // Detect when audio transitions from playing to not playing
    if (this.wasPlaying && !isCurrentlyPlaying) {
      this.onAudioFinished();
    }
    
    this.wasPlaying = isCurrentlyPlaying;
  }

  /**
   * Starts the audio sequence
   */
  public startSequence() {
    if (this.currentState !== "idle" && this.currentState !== "complete") {
      print("Warning: Sequence already in progress");
      return;
    }
    
    this.currentState = "idle";
    this.playFirstAudio();
  }

  /**
   * Plays the first audio
   */
  private playFirstAudio() {
    if (!this.firstAudio) {
      print("Warning: No first audio assigned, skipping to second audio");
      this.playSecondAudio();
      return;
    }

    this.currentState = "playingFirst";
    this.playAudio(this.firstAudio);
    print("Playing first audio: " + (this.firstAudio.name || "unnamed"));
  }

  /**
   * Plays the second audio
   */
  private playSecondAudio() {
    if (!this.secondAudio) {
      print("Warning: No second audio assigned, skipping to button press");
      this.pressButton();
      return;
    }

    this.currentState = "playingSecond";
    this.playAudio(this.secondAudio);
    print("Playing second audio: " + (this.secondAudio.name || "unnamed"));
  }

  /**
   * Programmatically presses the button
   */
  private pressButton() {
    this.currentState = "pressingButton";
    
    if (!this.buttonToPress) {
      print("Warning: No button assigned, skipping button press");
      this.playThirdAudio();
      return;
    }

    print("Pressing button programmatically");
    
    // Trigger the button by calling its onTriggerUp event
    if (this.buttonToPress && this.buttonToPress.onTriggerUp) {
      // Call all registered callbacks (pass null as event parameter)
      this.buttonToPress.onTriggerUp.call(null);
    }
    
    // Small delay before playing third audio to ensure button press is processed
    const delayEvent = this.createEvent("DelayedCallbackEvent");
    delayEvent.bind(() => {
      this.playThirdAudio();
    });
    delayEvent.reset(0.1); // 100ms delay
  }

  /**
   * Plays the third audio
   */
  private playThirdAudio() {
    if (!this.thirdAudio) {
      print("Warning: No third audio assigned");
      this.currentState = "complete";
      return;
    }

    this.currentState = "playingThird";
    this.playAudio(this.thirdAudio);
    print("Playing third audio: " + (this.thirdAudio.name || "unnamed"));
  }

  /**
   * Helper method to play an audio track
   */
  private playAudio(audioTrack: AudioTrackAsset) {
    if (!audioTrack) {
      print("Error: No audio track provided");
      return;
    }

    if (!this.audioComponent) {
      print("Error: AudioComponent not initialized");
      return;
    }

    // Stop any currently playing audio
    if (this.audioComponent.isPlaying()) {
      this.audioComponent.stop(false);
    }

    // Set the audio track
    this.audioComponent.audioTrack = audioTrack;
    
    // Set volume
    this.audioComponent.volume = this.volume;
    
    // Play the sound once (1 = play once)
    this.audioComponent.play(1);
    
    this.wasPlaying = true;
  }

  /**
   * Called when audio finishes playing
   */
  private onAudioFinished() {
    switch (this.currentState) {
      case "playingFirst":
        this.playSecondAudio();
        break;
      case "playingSecond":
        this.pressButton();
        break;
      case "playingThird":
        this.currentState = "complete";
        print("Sequence complete!");
        break;
      default:
        // Do nothing for other states
        break;
    }
  }

  /**
   * Stops the current sequence
   */
  public stopSequence() {
    if (this.audioComponent && this.audioComponent.isPlaying()) {
      this.audioComponent.stop(false);
    }
    this.currentState = "idle";
    this.wasPlaying = false;
    print("Sequence stopped");
  }

  /**
   * Gets the current state of the sequence
   */
  public getCurrentState(): string {
    return this.currentState;
  }
}

