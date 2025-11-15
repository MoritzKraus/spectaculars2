import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

/**
 * Button Sound Player - Plays a sound when a button is clicked
 * 
 * Setup Instructions:
 * 1. Add this script to a SceneObject
 * 2. Assign an AudioTrackAsset to "Sound To Play"
 * 3. Assign a button to "Play Button" 
 * 4. Optionally adjust volume and loop settings
 */

@component
export class ButtonSoundPlayer extends BaseScriptComponent {
  @ui.separator
  @ui.group_start("Audio Settings")
  @input
  @label("Sound To Play")
  private audioTrack: AudioTrackAsset;
  
  @input
  @label("Volume (0-1)")
  private volume: number = 1.0;
  
  @input
  @label("Loop Sound")
  private loopSound: boolean = false;
  @ui.group_end
  
  @ui.separator
  @ui.group_start("Button")
  @input
  @label("Play Button")
  private playButton: BaseButton;
  @ui.group_end

  private audioComponent: AudioComponent;
  private isPlaying: boolean = false;

  onAwake() {
    // Create AudioComponent on this scene object
    const sceneObject = this.getSceneObject();
    this.audioComponent = sceneObject.createComponent("AudioComponent");
    //this.audioComponent.isSpatial = false; // 2D audio (not spatial)
    
    // Set up button callback
    if (this.playButton) {
      this.createEvent("OnStartEvent").bind(() => {
        this.playButton.onTriggerUp.add(() => {
          if (this.isPlaying) {
            this.pauseSound();
          } else {
            this.playSound();
          }
          this.isPlaying = !this.isPlaying;
        });
      });
    }
  }

  /**
   * Plays the assigned sound
   */
  public playSound() {
    if (!this.audioTrack) {
      print("Warning: No audio track assigned");
      return;
    }

    if (!this.audioComponent) {
      print("Error: AudioComponent not initialized");
      return;
    }

    // Set the audio track
    this.audioComponent.audioTrack = this.audioTrack;
    
    // Set volume
    this.audioComponent.volume = this.volume;
    
    // Play the sound (1 = play once, -1 = loop forever)
    const loops = this.loopSound ? -1 : 1;
    this.audioComponent.play(loops);
    
    print("Playing sound: " + (this.audioTrack.name || "unnamed"));
  }

  /**
   * Stops the currently playing sound
   */
  public stopSound() {
    if (this.audioComponent && this.audioComponent.isPlaying()) {
      this.audioComponent.stop(false);
    }
  }

  /**
   * Pauses the currently playing sound
   */
  public pauseSound() {
    if (this.audioComponent && this.audioComponent.isPlaying()) {
      this.audioComponent.pause();
    }
  }

  /**
   * Resumes a paused sound
   */
  public resumeSound() {
    if (this.audioComponent && this.audioComponent.isPaused()) {
      this.audioComponent.resume();
    }
  }
}

