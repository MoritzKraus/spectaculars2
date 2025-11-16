import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

@component
export class AudioButtonTrigger extends BaseScriptComponent {
  @input
  @label("Audio Track")
  private audioTrack: AudioTrackAsset;
  
  @input
  @label("Target Script")
  private targetScript: ScriptComponent;
  
  @input
  @label("Function Name")
  private functionName: string = "";
  
  @input
  @label("Trigger Button")
  private triggerButton: BaseButton;

  private audioComponent: AudioComponent;
  private isWaiting: boolean = false;

  onAwake() {
    this.audioComponent = this.getSceneObject().createComponent("AudioComponent");
    
    this.createEvent("UpdateEvent").bind(this.onUpdate.bind(this));
    
    if (this.triggerButton) {
      this.createEvent("OnStartEvent").bind(() => {
        this.triggerButton.onTriggerUp.add(() => {
          this.playAndTrigger();
        });
      });
    }
  }

  public playAndTrigger() {
    if (!this.audioTrack || !this.targetScript || !this.functionName) return;
    
    this.audioComponent.audioTrack = this.audioTrack;
    this.audioComponent.play(1);
    this.isWaiting = true;
  }

  private onUpdate() {
    if (!this.isWaiting || this.audioComponent.isPlaying()) return;
    
    this.isWaiting = false;
    
    if (!this.targetScript) {
      print("AudioButtonTrigger: Target Script not set!");
      return;
    }
    
    if (!this.functionName) {
      print("AudioButtonTrigger: Function Name not set!");
      return;
    }
    
    const api = this.targetScript.api;
    if (!api) {
      print("AudioButtonTrigger: Script API not available!");
      return;
    }
    
    if (typeof api[this.functionName] === 'function') {
      print("AudioButtonTrigger: Calling function '" + this.functionName + "'");
      api[this.functionName]();
    } else {
      print("AudioButtonTrigger: Function '" + this.functionName + "' not found on target script. Available functions: " + Object.keys(api).join(", "));
    }
  }
}
