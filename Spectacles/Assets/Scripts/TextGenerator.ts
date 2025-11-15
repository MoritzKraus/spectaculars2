import { Gemini } from "RemoteServiceGateway.lspkg/HostedExternal/Gemini";
import { GeminiTypes } from "RemoteServiceGateway.lspkg/HostedExternal/GeminiTypes";
import { PinchButton } from "SpectaclesInteractionKit.lspkg/Components/UI/PinchButton/PinchButton";

@component
export class TextGenerator extends BaseScriptComponent {
  @ui.separator
  @ui.group_start("Text Generation Settings")
  @input
  @widget(new TextAreaWidget())
  private prompt: string = "Write a short creative story about augmented reality.";
  
  @input
  @label("Generate Text On Tap")
  private generateOnTap: boolean = true;
  @ui.group_end
  
  @ui.separator
  @ui.group_start("Output")
  @input
  @label("Text Display (Output)")
  private textDisplay: Text;
  
  @input
  @label("Button/Interactable Object")
  private buttonObject: PinchButton
  @ui.group_end
  
  private gestureModule: GestureModule = require("LensStudio:GestureModule");

  onAwake() {
    // Set up tap/click handler
    if (global.deviceInfoSystem.isEditor()) {
      // In editor, use mouse click
      this.createEvent("TapEvent").bind(() => {
        this.generateText();
      });
    } 
    
    // If button object is provided, set up interaction on it
    if (this.buttonObject) {
        this.buttonObject.onButtonPinched.add(() => {
          this.generateText();
        });
    }
  }

  /**
   * Generates text using the Gemini API based on the prompt
   */
  public generateText() {
    if (!this.textDisplay) {
      print("Error: Text display is not assigned");
      return;
    }

    // Show loading state
    this.textDisplay.sceneObject.enabled = true;
    this.textDisplay.text = "Generating...";

    // Create the Gemini API request
    let request: GeminiTypes.Models.GenerateContentRequest = {
      model: "gemini-2.0-flash",
      type: "generateContent",
      body: {
        contents: [
          {
            parts: [
              {
                text: this.prompt,
              },
            ],
            role: "user",
          },
        ],
      },
    };

    // Call the Gemini API
    Gemini.models(request)
      .then((response) => {
        print("Gemini response: " + JSON.stringify(response));
        
        // Extract the generated text from the response
        if (response.candidates && response.candidates.length > 0) {
          const generatedText = response.candidates[0].content.parts[0].text;
          this.textDisplay.text = generatedText;
          
          // The generated text is now available in textDisplay.text
          // You can access it from other scripts using: textGenerator.textDisplay.text
          print("Generated text: " + generatedText);
        } else {
          this.textDisplay.text = "No response generated";
        }
      })
      .catch((error) => {
        print("Gemini error: " + error);
        this.textDisplay.text = "Error: " + error;
      });
  }

  /**
   * Public method to get the generated text (for use as input in other scripts)
   */
  public getGeneratedText(): string {
    if (this.textDisplay) {
      return this.textDisplay.text;
    }
    return "";
  }

  /**
   * Public method to set a new prompt and generate text
   */
  public generateTextWithPrompt(newPrompt: string) {
    this.prompt = newPrompt;
    this.generateText();
  }
}

