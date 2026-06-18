import cv2
import mediapipe as mp
import numpy as np
import math

# -------------------- MediaPipe Setup --------------------
mp_pose = mp.solutions.pose
pose = mp_pose.Pose(
    static_image_mode=False,
    model_complexity=1,
    enable_segmentation=False,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)
mp_draw = mp.solutions.drawing_utils

# -------------------- Angle Calculation --------------------
def calculate_angle(a, b, c):
    a = np.array(a)
    b = np.array(b)
    c = np.array(c)

    radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - \
              np.arctan2(a[1]-b[1], a[0]-b[0])
    angle = abs(radians * 180.0 / np.pi)

    if angle > 180:
        angle = 360 - angle
    return angle

import json
import sys

# -------------------- Webcam --------------------
cap = cv2.VideoCapture(0)

while cap.isOpened():
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = pose.process(rgb)

    feedback_data = {
        "status": "No Person Detected",
        "angles": {},
        "perfect": False
    }

    if result.pose_landmarks:
        lm = result.pose_landmarks.landmark

        # ----------- Landmarks (Left Side) -----------
        shoulder = [lm[mp_pose.PoseLandmark.LEFT_SHOULDER].x,
                    lm[mp_pose.PoseLandmark.LEFT_SHOULDER].y]
        elbow = [lm[mp_pose.PoseLandmark.LEFT_ELBOW].x,
                 lm[mp_pose.PoseLandmark.LEFT_ELBOW].y]
        wrist = [lm[mp_pose.PoseLandmark.LEFT_WRIST].x,
                 lm[mp_pose.PoseLandmark.LEFT_WRIST].y]

        hip = [lm[mp_pose.PoseLandmark.LEFT_HIP].x,
               lm[mp_pose.PoseLandmark.LEFT_HIP].y]
        knee = [lm[mp_pose.PoseLandmark.LEFT_KNEE].x,
                lm[mp_pose.PoseLandmark.LEFT_KNEE].y]
        ankle = [lm[mp_pose.PoseLandmark.LEFT_ANKLE].x,
                 lm[mp_pose.PoseLandmark.LEFT_ANKLE].y]

        # ----------- Angle Calculations -----------
        hip_angle = calculate_angle(shoulder, hip, ankle)
        arm_angle = calculate_angle(shoulder, elbow, wrist)
        leg_angle = calculate_angle(hip, knee, ankle)

        # ----------- Feedback Logic -----------
        hand_ok = 80 <= arm_angle <= 110       # ~90°
        leg_ok = leg_angle >= 165               # straight leg
        hip_ok = 165 <= hip_angle <= 185        # straight body

        if not hip_ok:
            feedback_data["status"] = "Fix Hip Position ❌"
        elif not hand_ok:
            feedback_data["status"] = "Fix Hand/Arm Position ❌"
        elif not leg_ok:
            feedback_data["status"] = "Straighten Legs ❌"
        else:
            feedback_data["status"] = "Perfect Plank ✅"
            feedback_data["perfect"] = True

        feedback_data["angles"] = {
            "hip": int(hip_angle),
            "arm": int(arm_angle),
            "leg": int(leg_angle)
        }

    # Print JSON to stdout for Electron to read
    print(json.dumps(feedback_data))
    sys.stdout.flush()

    # Optional: Still show image if needed for debugging
    # cv2.imshow("AI Plank Posture Correction", frame)
    # if cv2.waitKey(10) & 0xFF == ord('q'):
    #     break

cap.release()
# cv2.destroyAllWindows()
