// exercises.js – Professional Grade Rep Counting & Form Validation (Complete Set)

var Exercises = (function () {

    // -----------------------
    // Math & Helper Functions
    // -----------------------
    
    function angle(a, b, c) {
        if (!a || !b || !c) return 180;
        const AB = { x: a.x - b.x, y: a.y - b.y };
        const CB = { x: c.x - b.x, y: c.y - b.y };
        const dot = AB.x * CB.x + AB.y * CB.y;
        const mag1 = Math.sqrt(AB.x * AB.x + AB.y * AB.y) || 1e-6;
        const mag2 = Math.sqrt(CB.x * CB.x + CB.y * CB.y) || 1e-6;
        let cosv = dot / (mag1 * mag2);
        cosv = Math.max(-1, Math.min(1, cosv));
        return Math.acos(cosv) * (180 / Math.PI);
    }

    function distance(a, b) {
        if (!a || !b) return 0;
        return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
    }

    function isVisible(kp, minScore = 0.4) {
        return kp && typeof kp.score !== 'undefined' && kp.score >= minScore;
    }

    // Exponential Moving Average for smoothing
    function smooth(rep, key, value, alpha = 0.2) {
        if (typeof rep[key] === 'undefined') rep[key] = value;
        else rep[key] = rep[key] * (1 - alpha) + value * alpha;
        return rep[key];
    }

    // Dynamic Scale: Uses shoulder width or torso length
    function computeScale(kp) {
        if (kp.left_shoulder && kp.right_shoulder && isVisible(kp.left_shoulder) && isVisible(kp.right_shoulder)) {
            return distance(kp.left_shoulder, kp.right_shoulder);
        }
        if (kp.left_hip && kp.left_shoulder && isVisible(kp.left_hip) && isVisible(kp.left_shoulder)) {
            return distance(kp.left_hip, kp.left_shoulder);
        }
        return 100; // Fallback
    }

    // Debounce voice feedback (prevents spamming)
    function giveFeedback(rep, speakFunc, message) {
        const now = Date.now();
        if (!rep._lastFeedbackTime) rep._lastFeedbackTime = 0;
        if (now - rep._lastFeedbackTime > 2500) {
            speakFunc(message);
            rep._lastFeedbackTime = now;
        }
    }

    // -----------------------
    // Main Logic Runner
    // -----------------------

    function run(exName, keypoints, rep, textOut, speak) {
        let kp = {};
        keypoints.forEach(k => { kp[k.name] = k; });

        const CONFIDENCE = 0.4;
        const SCALE = computeScale(kp);

        if (!rep._meta) rep._meta = { lastCountTime: 0 };
        if (typeof rep.count === 'undefined') rep.count = 0;

        // General cooldown
        function canCount() {
            return (Date.now() - (rep._meta.lastCountTime || 0)) > 800;
        }

        switch (exName) {
            
            // ============================================
            // 1. SQUATS (High Accuracy)
            // ============================================
            case "squats": {
                const required = ['left_hip', 'left_knee', 'left_ankle', 'right_hip', 'right_knee'];
                if (!required.every(r => isVisible(kp[r], CONFIDENCE))) {
                    textOut("Show full legs and hips");
                    return;
                }

                const lAngle = angle(kp.left_hip, kp.left_knee, kp.left_ankle);
                const rAngle = angle(kp.right_hip, kp.right_knee, kp.right_ankle);
                let kneeAngle = (lAngle + rAngle) / 2;
                
                kneeAngle = smooth(rep, 'sq_angle', kneeAngle, 0.2);

                if (!rep._state) rep._state = 'standing';

                textOut(`Squats: ${Math.round(kneeAngle)}° [${rep._state}]`);

                if (rep._state === 'standing') {
                    if (kneeAngle < 130) rep._state = 'descending';
                } 
                else if (rep._state === 'descending') {
                    if (kneeAngle < 95) { 
                        rep._state = 'bottom';
                        rep._depthQuality = 'good';
                    } else if (kneeAngle > 140) {
                        rep._state = 'standing';
                        giveFeedback(rep, speak, "Go lower next time");
                    }
                }
                else if (rep._state === 'bottom') {
                    if (kneeAngle < 80) rep._depthQuality = 'perfect';
                    if (kneeAngle > 120) rep._state = 'ascending';
                }
                else if (rep._state === 'ascending') {
                    if (kneeAngle > 160 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._state = 'standing';
                        if (rep._depthQuality === 'perfect') speak(`${rep.count} - Perfect`);
                        else speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 2. PUSH-UPS (High Accuracy + Form Check)
            // ============================================
            case "push-ups": {
                const leftVis = isVisible(kp.left_shoulder) && isVisible(kp.left_elbow) && isVisible(kp.left_wrist);
                const rightVis = isVisible(kp.right_shoulder) && isVisible(kp.right_elbow) && isVisible(kp.right_wrist);

                if (!leftVis && !rightVis) { textOut("Show upper body"); return; }

                const s = leftVis ? kp.left_shoulder : kp.right_shoulder;
                const e = leftVis ? kp.left_elbow : kp.right_elbow;
                const w = leftVis ? kp.left_wrist : kp.right_wrist;
                const h = leftVis ? kp.left_hip : kp.right_hip;
                const k = leftVis ? kp.left_knee : kp.right_knee;

                let elbowAngle = angle(s, e, w);
                elbowAngle = smooth(rep, 'pu_elbow', elbowAngle, 0.25);

                let bodyAngle = (isVisible(h) && isVisible(k)) ? angle(s, h, k) : 180;

                if (!rep._state) rep._state = 'up';

                textOut(`Pushups: Elbow ${Math.round(elbowAngle)}° | Body ${Math.round(bodyAngle)}°`);

                if (bodyAngle < 150 && isVisible(k)) giveFeedback(rep, speak, "Keep back straight");

                if (rep._state === 'up') {
                    if (elbowAngle < 140) rep._state = 'down_phase';
                }
                else if (rep._state === 'down_phase') {
                    if (elbowAngle < 90) rep._state = 'bottom';
                    else if (elbowAngle > 160) {
                        rep._state = 'up';
                        giveFeedback(rep, speak, "Go lower");
                    }
                }
                else if (rep._state === 'bottom') {
                    if (elbowAngle > 120) rep._state = 'up_phase';
                }
                else if (rep._state === 'up_phase') {
                    if (elbowAngle > 160 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._state = 'up';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 3. BICEP CURLS (High Accuracy + Anti-Swing)
            // ============================================
            case "bicep-curls": {
                const side = isVisible(kp.right_elbow) ? 'right' : 'left';
                if (!isVisible(kp[side + '_shoulder']) || !isVisible(kp[side + '_wrist'])) {
                    textOut("Show arm clearly"); return;
                }

                const s = kp[side + '_shoulder'], e = kp[side + '_elbow'], w = kp[side + '_wrist'], h = kp[side + '_hip'];
                let armAngle = angle(s, e, w);
                armAngle = smooth(rep, 'bc_angle', armAngle, 0.2);

                let swingAngle = isVisible(h) ? angle(e, s, h) : 0;

                if (!rep._state) rep._state = 'down';

                textOut(`Curls: ${Math.round(armAngle)}° [${rep._state}]`);

                if (rep._state === 'down') {
                    if (armAngle < 140) rep._state = 'curling';
                }
                else if (rep._state === 'curling') {
                    if (isVisible(h) && swingAngle > 30) giveFeedback(rep, speak, "Keep elbow still");
                    if (armAngle < 55) rep._state = 'up';
                }
                else if (rep._state === 'up') {
                    if (armAngle > 100) rep._state = 'lowering';
                }
                else if (rep._state === 'lowering') {
                    if (armAngle > 155 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._state = 'down';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 4. PLANK HOLD (Timer Logic)
            // ============================================
            case "plank-hold": {
                if (!isVisible(kp.left_shoulder) || !isVisible(kp.left_hip) || !isVisible(kp.left_ankle)) {
                    textOut("Position full body side-view"); return;
                }
                let bodyAngle = angle(kp.left_shoulder, kp.left_hip, kp.left_ankle);
                bodyAngle = smooth(rep, 'pl_angle', bodyAngle, 0.1);

                const isGoodForm = bodyAngle > 165 && bodyAngle < 195;

                if (isGoodForm) {
                    if (!rep.startTime) {
                        rep.startTime = Date.now();
                        speak("Hold it");
                    }
                    const seconds = Math.floor((Date.now() - rep.startTime) / 1000);
                    textOut(`Plank Time: ${seconds}s`);
                    if (seconds > 0 && seconds % 10 === 0 && rep._lastSpoken !== seconds) {
                        speak(`${seconds} seconds`);
                        rep._lastSpoken = seconds;
                    }
                } else {
                    if (rep.startTime) {
                        if (!rep.warnTime) rep.warnTime = Date.now();
                        if (Date.now() - rep.warnTime > 2000) {
                            textOut("Fix Form!");
                            giveFeedback(rep, speak, bodyAngle < 160 ? "Hips too high" : "Hips too low");
                        }
                    } else textOut(`Get into position (${Math.round(bodyAngle)}°)`);
                }
                break;
            }

            // ============================================
            // 5. JUMPING JACKS (New Logic)
            // ============================================
            case "jumping-jacks": {
                if (!isVisible(kp.left_ankle) || !isVisible(kp.right_ankle)) { textOut("Show full body"); return; }

                const legDist = Math.abs(kp.left_ankle.x - kp.right_ankle.x);
                const spread = smooth(rep, 'jj_spread', legDist / SCALE, 0.3);
                
                // Hands logic
                const noseY = kp.nose ? kp.nose.y : kp.left_shoulder.y;
                const handsUp = isVisible(kp.left_wrist) && kp.left_wrist.y < noseY;

                if (!rep._state) rep._state = 'in';

                textOut(`Jacks: Spread ${spread.toFixed(2)} [${rep._state}]`);

                if (rep._state === 'in') {
                    if (spread > 0.8 && handsUp) rep._state = 'out';
                }
                else if (rep._state === 'out') {
                    if (spread < 0.4 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._state = 'in';
                        if (rep.count % 5 === 0) speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 6. LUNGES (New Logic)
            // ============================================
            case "lunges": {
                if (!isVisible(kp.left_knee) || !isVisible(kp.right_knee)) { textOut("Show legs"); return; }

                const lAngle = angle(kp.left_hip, kp.left_knee, kp.left_ankle);
                const rAngle = angle(kp.right_hip, kp.right_knee, kp.right_ankle);
                const smoothKnee = smooth(rep, 'lg_knee', Math.min(lAngle, rAngle), 0.2);

                if (!rep._state) rep._state = 'standing';
                textOut(`Lunges: ${Math.round(smoothKnee)}° [${rep._state}]`);

                if (rep._state === 'standing') {
                    if (smoothKnee < 130) rep._state = 'down_phase';
                }
                else if (rep._state === 'down_phase') {
                    if (smoothKnee < 95) rep._state = 'bottom';
                }
                else if (rep._state === 'bottom') {
                    if (smoothKnee > 150 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._state = 'standing';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 7. CALF RAISES (Restored)
            // ============================================
            case "calf_raises": {
                if (!isVisible(kp.left_ankle, CONFIDENCE)) { textOut("Show feet"); return; }
                
                let ankleY = (kp.left_ankle.y + kp.right_ankle.y) / 2;
                ankleY = smooth(rep, 'smAnkle', ankleY, 0.25);

                if (!rep._calfState) { rep._calfState = 'bottom'; rep._baselineAnkle = ankleY; }
                
                const rise = rep._baselineAnkle - ankleY;
                const minRise = Math.max(10, SCALE * 0.06);

                textOut(`Calf: ${Math.round(rise)}px`);

                if (rep._calfState === 'bottom') {
                    if (rise < minRise * 0.3) rep._baselineAnkle = rep._baselineAnkle * 0.98 + ankleY * 0.02;
                    if (rise > minRise) rep._calfState = 'raised';
                } else if (rep._calfState === 'raised') {
                    if (rise < minRise * 0.4 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._calfState = 'bottom';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 8. GLUTE BRIDGE (Restored)
            // ============================================
            case "glute_bridge": {
                if (!isVisible(kp.left_hip) || !isVisible(kp.left_knee)) { textOut("Show body side view"); return; }

                const shoulder = { x: (kp.left_shoulder.x + kp.right_shoulder.x)/2, y: (kp.left_shoulder.y + kp.right_shoulder.y)/2 };
                const hip = { x: (kp.left_hip.x + kp.right_hip.x)/2, y: (kp.left_hip.y + kp.right_hip.y)/2 };
                const knee = { x: (kp.left_knee.x + kp.right_knee.x)/2, y: (kp.left_knee.y + kp.right_knee.y)/2 };

                let hipAngle = angle(shoulder, hip, knee);
                let hipY = smooth(rep, 'smBridgeY', hip.y, 0.3);
                hipAngle = smooth(rep, 'smBridgeAngle', hipAngle, 0.3);

                if (!rep._bridgeState) { rep._bridgeState = 'down'; rep._baselineHipY = hipY; }
                const rise = rep._baselineHipY - hipY;

                textOut(`Bridge: ${Math.round(hipAngle)}°`);

                if (rep._bridgeState === 'down') {
                    if (rise < 10) rep._baselineHipY = rep._baselineHipY * 0.98 + hipY * 0.02;
                    if (hipAngle > 160 && rise > (SCALE * 0.1)) rep._bridgeState = 'up';
                } else if (rep._bridgeState === 'up') {
                    if (hipAngle < 145 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._bridgeState = 'down';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 9. SHOULDER SHRUG (Restored)
            // ============================================
            case "shoulder-shrug": {
                const sY = (kp.left_shoulder.y + kp.right_shoulder.y) / 2;
                let smSh = smooth(rep, 'smShrug', sY, 0.25);

                if (!rep._shrugState) { rep._shrugState = 'relaxed'; rep._baseS = smSh; }

                const lift = rep._baseS - smSh;
                const minLift = Math.max(8, SCALE * 0.05);
                textOut(`Shrug: ${Math.round(lift)}px`);

                if (rep._shrugState === 'relaxed') {
                    if (lift < minLift * 0.3) rep._baseS = rep._baseS * 0.98 + smSh * 0.02;
                    if (lift > minLift) rep._shrugState = 'raised';
                } else if (rep._shrugState === 'raised') {
                    if (lift < minLift * 0.4 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._shrugState = 'relaxed';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 10. PULL UPS (Restored)
            // ============================================
            case "pullups": {
                if (!isVisible(kp.left_elbow)) { textOut("Show arms"); return; }
                
                let elbowAngle = angle(kp.left_shoulder, kp.left_elbow, kp.left_wrist);
                elbowAngle = smooth(rep, 'smPull', elbowAngle, 0.3);
                if (!rep._pullState) rep._pullState = 'hanging';
                
                textOut(`Pullup: ${Math.round(elbowAngle)}°`);

                if (rep._pullState === 'hanging') {
                    if (elbowAngle < 90) rep._pullState = 'pulled';
                } else if (rep._pullState === 'pulled') {
                    if (elbowAngle > 145 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._pullState = 'hanging';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 11. SINGLE ARM TRICEP (Restored)
            // ============================================
            case "single-hand-tricep": {
                const side = isVisible(kp.right_shoulder) ? 'right' : 'left';
                let ang = angle(kp[side+'_shoulder'], kp[side+'_elbow'], kp[side+'_wrist']);
                ang = smooth(rep, 'smTri', ang, 0.3);
                
                if (!rep._triState) rep._triState = 'extended';
                textOut(`Tricep: ${Math.round(ang)}°`);

                if (rep._triState === 'extended') {
                    if (ang < 90) rep._triState = 'flexed';
                } else if (rep._triState === 'flexed') {
                    if (ang > 150 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._triState = 'extended';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 12. CRUNCHES (Restored)
            // ============================================
            case "crunches": {
                if (!isVisible(kp.left_hip)) { textOut("Show body"); return; }
                const hip = kp.left_hip;
                const sh = kp.left_shoulder;
                const kn = kp.left_knee;

                let hipAngle = angle(sh, hip, kn);
                hipAngle = smooth(rep, 'crAngle', hipAngle, 0.3);
                
                if (!rep._crState) rep._crState = 'flat';
                textOut(`Crunch: ${Math.round(hipAngle)}°`);

                if (rep._crState === 'flat') {
                    if (hipAngle < 135) rep._crState = 'curled';
                } else if (rep._crState === 'curled') {
                    if (hipAngle > 155 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._crState = 'flat';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 13. DEAD BUG (Restored)
            // ============================================
            case "dead-bug": {
                // Simplified relative movement logic
                if (!isVisible(kp.left_knee)) { textOut("Show full body"); return; }
                
                // Track knee movement relative to hip
                const lDist = distance(kp.left_knee, kp.left_hip);
                const rDist = distance(kp.right_knee, kp.right_hip);
                const diff = Math.abs(lDist - rDist);
                const smDiff = smooth(rep, 'dbDiff', diff, 0.3);

                if (!rep._dbState) rep._dbState = 'neutral';
                textOut(`DeadBug: ${Math.round(smDiff)}px`);

                if (rep._dbState === 'neutral') {
                    if (smDiff > SCALE * 0.3) rep._dbState = 'extended';
                } else if (rep._dbState === 'extended') {
                    if (smDiff < SCALE * 0.1 && canCount()) {
                        rep.count++;
                        rep._meta.lastCountTime = Date.now();
                        rep._dbState = 'neutral';
                        speak(String(rep.count));
                    }
                }
                break;
            }

            // ============================================
            // 14. MOUNTAIN CLIMBERS (Restored)
            // ============================================
            case "mountain-climbers": {
                const lKnee = smooth(rep, 'mcL', kp.left_knee.y, 0.3);
                const rKnee = smooth(rep, 'mcR', kp.right_knee.y, 0.3);
                const hipY = kp.left_hip.y;

                const lUp = (hipY - lKnee) > (SCALE * 0.2);
                const rUp = (hipY - rKnee) > (SCALE * 0.2);

                if (!rep._mcLast) rep._mcLast = 'none';
                textOut(`Climbers: L:${lUp} R:${rUp}`);

                if (lUp && !rUp && rep._mcLast !== 'left' && canCount()) {
                    rep.count++;
                    rep._meta.lastCountTime = Date.now();
                    rep._mcLast = 'left';
                    if (rep.count % 5 === 0) speak(String(rep.count));
                } else if (rUp && !lUp && rep._mcLast !== 'right' && canCount()) {
                    rep.count++;
                    rep._meta.lastCountTime = Date.now();
                    rep._mcLast = 'right';
                    if (rep.count % 5 === 0) speak(String(rep.count));
                }
                break;
            }

            // Default
            default: {
                textOut(`${exName}: Logic default`);
                break;
            }
        }
    }

    return { run };

})();