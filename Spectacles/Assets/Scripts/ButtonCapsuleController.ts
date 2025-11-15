import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

/**
 * Button Capsule Controller - Shows/hides a capsule when a button is clicked
 * 
 * Setup Instructions:
 * 1. Add this script to a SceneObject
 * 2. Assign the capsule SceneObject to "Capsule Object"
 * 3. Assign a button to "Toggle Button"
 * 4. Choose whether to toggle or just show the capsule
 */

@component
export class ButtonCapsuleController extends BaseScriptComponent {
  @ui.separator
  @ui.group_start("Capsule Settings")
  @input
  @label("Capsule Object")
  private capsuleObject: SceneObject;
  
  @input
  @label("Toggle On/Off (otherwise just shows)")
  private toggleMode: boolean = true;
  
  @input
  @label("Start Hidden")
  private startHidden: boolean = true;
  @ui.group_end
  
  @ui.separator
  @ui.group_start("Button")
  @input
  @label("Toggle Button")
  private toggleButton: BaseButton;
  @ui.group_end

  onAwake() {
    // Set initial visibility
    if (this.capsuleObject) {
      this.capsuleObject.enabled = !this.startHidden;
    }
    
    // Set up button callback
    if (this.toggleButton) {
      this.createEvent("OnStartEvent").bind(() => {
        this.toggleButton.onTriggerUp.add(() => {
          this.toggleCapsule();
        });
      });
    }
  }

  /**
   * Toggles or shows the capsule
   */
  public toggleCapsule() {
    if (!this.capsuleObject) {
      print("Warning: No capsule object assigned");
      return;
    }

    if (this.toggleMode) {
      // Toggle visibility
      this.capsuleObject.enabled = !this.capsuleObject.enabled;
      print("Capsule " + (this.capsuleObject.enabled ? "shown" : "hidden"));
    } else {
      // Just show it
      this.capsuleObject.enabled = true;
      print("Capsule shown");
    }
  }

  /**
   * Shows the capsule
   */
  public showCapsule() {
    if (this.capsuleObject) {
      this.capsuleObject.enabled = true;
    }
  }

  /**
   * Hides the capsule
   */
  public hideCapsule() {
    if (this.capsuleObject) {
      this.capsuleObject.enabled = false;
    }
  }

  /**
   * Gets the current visibility state
   */
  public isCapsuleVisible(): boolean {
    return this.capsuleObject ? this.capsuleObject.enabled : false;
  }
}

