import "aframe";
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';



function Demo() {
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'employee') {
      navigate('/login');
    }

    // Register AFRAME components only once
    if (!AFRAME.components.hazard) {
      AFRAME.registerComponent("hazard", {
        schema: {
          message: { type: "string" },
        },
        init: function () {
          this.el.addEventListener("click", () => {
            const panel = document.querySelector("#infopanel");
            const text = document.querySelector("#infotext");
            text.setAttribute("value", this.data.message);
            panel.setAttribute("visible", "true");
          });
        },
      });

      AFRAME.registerComponent("close-panel", {
        init: function () {
          this.el.addEventListener("click", () => {
            const panel = document.querySelector("#infopanel");
            const quiz = document.querySelector("#quizpanel");
            const quizBox = document.querySelector("#quizbox");

            panel.setAttribute("visible", "false");
            quiz.setAttribute("visible", "false");
            quizBox.setAttribute("visible", "true");
          });
        },
      });

      AFRAME.registerComponent("open-quiz", {
        init: function () {
          this.el.addEventListener("click", () => {
            // Navigate to the quiz page instead of showing in-scene quiz
            window.location.href = '/quiz';
          });
        },
      });

      AFRAME.registerComponent("quiz-answer", {
        schema: {
          correct: { type: "boolean" },
        },
        init: function () {
          this.el.addEventListener("click", () => {
            const feedback = document.querySelector("#quizfeedback");
            feedback.setAttribute(
              "value",
              this.data.correct ? "Correct Choice!" : "Unsafe Action! Try again."
            );
            feedback.setAttribute("color", this.data.correct ? "green" : "red");

            // Track score
            if (this.data.correct) {
              window.quizScore = (window.quizScore || 0) + 1;
            }
          });
        },
      });

      AFRAME.registerComponent("submit-quiz", {
        init: function () {
          this.el.addEventListener("click", () => {
            const user = JSON.parse(localStorage.getItem('user'));
            const score = window.quizScore || 0;

            fetch('http://127.0.0.1:5000/api/quiz/submit', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ user_id: user.user_id, score: score })
            })
            .then(response => response.json())
            .then(data => {
              console.log('Score submitted:', data);
            })
            .catch(err => console.error('Error submitting score:', err));
          });
        },
      });
    }
  }, [navigate]);

  return (
    <a-scene>
      <a-sky src="/Warehouse.jpg" rotation="0 -80 0" radius="700"></a-sky>

      <a-entity camera look-controls fov="90">
        <a-entity
          cursor="rayOrigin: mouse"
          raycaster="objects: .clickable"
        ></a-entity>
      </a-entity>

      {/* Info Panel */}
      <a-entity
        id="infopanel"
        geometry="primitive: plane; height: 1.5; width: 3"
        material="color: black; opacity: 0.8"
        position="0 2 -3"
        visible="false"
      >
        <a-text
          id="infotext"
          value=""
          color="white"
          align="center"
          width="2.8"
          position="0 0.2 0.01"
        ></a-text>
        <a-entity
          geometry="primitive: plane; height: 0.3; width: 0.6"
          material="color: red"
          position="0 -0.5 0.02"
          class="clickable"
          close-panel
        ></a-entity>
        <a-text
          value="CLOSE"
          color="white"
          align="center"
          width="3"
          position="0 -0.5 0.03"
        ></a-text>
      </a-entity>
     
      <a-assets>
        <img id="Wetfloor Icon" src="/WetIcon.png" />
        <img id="forklift Icon" src="/Forklift.png" />
        <img id="Stacked Icon" src="/StackedBox.png" />
        <img id="StartQuiz" src="/Startquiz.png" />
        

      </a-assets>

      {/* Hazards */}

      <a-image src="#Wetfloor Icon" position="6 -2 -10"  width="2" height="1.5" class="clickable" hazard="message: Wet Floor Detected: Risk of slipping.   Move Carefully and place Yellow Corn"></a-image>
      <a-image src="#forklift Icon" position="2 -2 -10" width="2" height="1.5" class="clickable" hazard="message: Forklift moving: Risk of Hurting yourself.  Maintain safe distance. "></a-image>
      <a-image src="#Stacked Icon" position="-1 -1.5 -7" width="2" height="1.5" class="clickable" hazard="message: Improperly stacked boxes: Risk of falling objects.  Report to your Supervisor."></a-image>

      {/* QUIZ Box Trigger */}
      <a-image
        id="quizbox" 
        src="#StartQuiz"
        position="0 0.5 -3"
        class="clickable"
        open-quiz
      > </a-image>
      

      {/* QUIZ Panel */}
      <a-entity
        id="quizpanel"
        geometry="primitive: plane; height: 5; width: 5"
        material="color: black; opacity: 0.95"
        position="0 -1.2 -4"
        visible="false"
        lookat="[camera]"
      >
        <a-text value="SAFETY ACTION TEST" color="yellow" align="center" width="6" position="0 2.2 0.01"></a-text>

        {/* Q1: Wet Floor */}
        <a-text value="1. Wet floor found. What is your action?" position="-2 1.6 0.01" width="3.5"></a-text>
        <a-entity class="clickable" quiz-answer="correct: true" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="-1 1.2 0.01">
            <a-text value="Place Yellow Cones" align="center" width="3"></a-text>
        </a-entity>
        <a-entity class="clickable" quiz-answer="correct: false" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="1 1.2 0.01">
            <a-text value="Walk over carefully" align="center" width="3"></a-text>
        </a-entity>

        {/* Q2: Forklift */}
        <a-text value="2. Forklift active. Best move?" position="-2 0.7 0.01" width="3.5"></a-text>
        <a-entity class="clickable" quiz-answer="correct: false" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="-1 0.3 0.01">
            <a-text value="Wave at driver" align="center" width="3"></a-text>
        </a-entity>
        <a-entity class="clickable" quiz-answer="correct: true" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="1 0.3 0.01">
            <a-text value="Safe Distance" align="center" width="3"></a-text>
        </a-entity>

        {/* Q3: Stacked Boxes */}
        <a-text value="3. Leaning boxes. What now?" position="-2 -0.2 0.01" width="3.5"></a-text>
        <a-entity class="clickable" quiz-answer="correct: true" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="-1 -0.6 0.01">
            <a-text value="Report to Manager" align="center" width="3"></a-text>
        </a-entity>
        <a-entity class="clickable" quiz-answer="correct: false" geometry="primitive: plane; width: 1.8; height: 0.3" material="color: #333" position="1 -0.6 0.01">
            <a-text value="Try to catch them" align="center" width="3"></a-text>
        </a-entity>

        {/* Feedback Area */}
        <a-text id="quizfeedback" value="Choose the safest action" align="center" width="5" position="0 -1.2 0.01" color="#4CC3D9"></a-text>
        
        {/* --- BUTTONS SECTION --- */}

        {/* FINISH Button (Green) */}
        <a-entity class="clickable" submit-quiz geometry="primitive: plane; height: 0.4; width: 1.2" material="color: green" position="-0.6 -2 0.02">
            <a-text value="FINISH" align="center" width="4" position="0 0 0.01"></a-text>
        </a-entity>

        {/* EXIT Button (Red) */}
        <a-entity class="clickable" close-panel geometry="primitive: plane; height: 0.4; width: 1.2" material="color: #d32f2f" position="0.6 -2 0.02">
            <a-text value="EXIT" align="center" width="4" position="0 0 0.01"></a-text>
        </a-entity>

      </a-entity>


    </a-scene>
  );
}

export default Demo;
