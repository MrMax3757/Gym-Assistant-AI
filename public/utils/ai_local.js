// ai_local.js – Enhanced Local Command Parser (No Internet Required)

var AILocal = (function () {

    function handleTranscript(text) {
        text = text.toLowerCase().trim();

        let actions = [];
        let reply = "";

        console.log("[AILocal] Processing:", text);

        // -------------------------
        // BASIC WORKOUT CONTROLS
        // -------------------------

        if (text.includes("start") || text.includes("begin")) {
            actions.push({ type: "start" });
            reply = "Starting workout.";
            return { actions, reply }; 
        }

        if (text === "stop workout" || text === "stop exercise") {
            actions.push({ type: "stop" });
            reply = "Stopping workout.";
            return { actions, reply };
        }

        if (text.includes("next") || text.includes("skip")) {
            actions.push({ type: "next" });
            reply = "Switching to next exercise.";
            return { actions, reply };
        }

        // -------------------------
        // EXERCISE SELECTOR
        // Priority: Specific phrases must come before single words
        // -------------------------

        const exercises = {
            // --- CHEST (Must be before "Press") ---
            "chest press": "chest-press",
            "bench press": "chest-press",
            "chest": "chest-press",
            "bench": "chest-press",

            // --- SHOULDER (Must be before generic "Press") ---
            "shoulder press": "shoulder-press",
            "military press": "shoulder-press",
            "overhead press": "shoulder-press",
            "shoulder": "shoulder-press",
            "military": "shoulder-press",
            "overhead": "shoulder-press",
            
            // --- GENERIC "PRESS" --- 
            // Only map "press" to shoulder-press if "chest" wasn't found earlier
            "press": "shoulder-press",

            // --- SQUATS ---
            "squats": "squats",
            "squat": "squats",
            
            // --- BICEP CURLS ---
            "bicep curls": "bicep-curls",
            "bicep curl": "bicep-curls",
            "arm curl": "bicep-curls",
            "curls": "bicep-curls",
            "curl": "bicep-curls",
            "bicep": "bicep-curls",
            "biceps": "bicep-curls",
            
            // --- LUNGES ---
            "lunges": "lunges",
            "lunge": "lunges",
            
            // --- LATERAL RAISES ---
            "lateral raises": "lateral-raises",
            "lateral raise": "lateral-raises",
            "side raise": "lateral-raises",
            "lateral": "lateral-raises",
            "raise": "lateral-raises",
            "raises": "lateral-raises",
            
            // --- PUSH UPS ---
            "push ups": "push-ups",
            "push up": "push-ups",
            "pushups": "push-ups",
            "pushup": "push-ups",
            "push": "push-ups",
            
            // --- PLANK ---
            "plank hold": "plank-hold",
            "hold plank": "plank-hold",
            "planks": "plank-hold",
            "plank": "plank-hold",
            
            // --- JUMPING JACKS ---
            "jumping jacks": "jumping-jacks",
            "jumping jack": "jumping-jacks",
            "jumping": "jumping-jacks",
            "jacks": "jumping-jacks",
            "jack": "jumping-jacks",
            
            // --- MOUNTAIN CLIMBERS ---
            "mountain climbers": "mountain-climbers",
            "mountain climber": "mountain-climbers",
            "climbers": "mountain-climbers",
            "climber": "mountain-climbers",
            "mountain": "mountain-climbers",
            
            // --- BURPEES ---
            "burpees": "burpees",
            "burpee": "burpees",
            
            // --- HIGH KNEES ---
            "high knees": "high-knees",
            "high knee": "high-knees",
            "knees": "high-knees",
            "knee": "high-knees",
            
            // --- TRICEP DIPS ---
            "tricep dips": "tricep-dips",
            "tricep dip": "tricep-dips",
            "dips": "tricep-dips",
            "dip": "tricep-dips",
            "triceps": "tricep-dips",
            "tricep": "tricep-dips",
            
            // --- SINGLE ARM TRICEP ---
            "single arm tricep": "single-hand-tricep",
            "single arm triceps": "single-hand-tricep",
            "one arm tricep": "single-hand-tricep",
            "overhead tricep": "single-hand-tricep",

            // --- LEG RAISES ---
            "leg raises": "leg-raises",
            "leg raise": "leg-raises",
            "leg lifts": "leg-raises",
            "leg lift": "leg-raises",
            
            // --- RUSSIAN TWISTS ---
            "russian twists": "russian-twists",
            "russian twist": "russian-twists",
            "russian": "russian-twists",
            "twists": "russian-twists",
            "twist": "russian-twists",
            
            // --- WALL SIT ---
            "wall sit": "wall-sit",
            "wall sits": "wall-sit",
            "wall": "wall-sit",
            
            // --- CALF RAISES ---
            "calf raises": "calf_raises",
            "calf raise": "calf_raises",
            "calves": "calf_raises",
            "calf": "calf_raises",
            "heel raise": "calf_raises",
            
            // --- GLUTE BRIDGE ---
            "glute bridges": "glute_bridge",
            "glute bridge": "glute_bridge",
            "hip bridge": "glute_bridge",
            "hip thrust": "glute_bridge",
            "glutes": "glute_bridge",
            "bridge": "glute_bridge",
            
            // --- SIDE PLANK ---
            "side plank": "side-plank",
            "side planks": "side-plank",
            
            // --- BOX JUMPS ---
            "box jumps": "box-jumps",
            "box jump": "box-jumps",
            "box": "box-jumps",
            "jump": "box-jumps",
            
            // --- STEP UPS ---
            "step ups": "step-ups",
            "step up": "step-ups",
            "stepups": "step-ups",
            "steps": "step-ups",
            "step": "step-ups",
            
            // --- BICYCLE CRUNCHES ---
            "bicycle crunches": "bicycle-crunches",
            "bicycle crunch": "bicycle-crunches",
            "bicycles": "bicycle-crunches",
            "bicycle": "bicycle-crunches",
            "bike": "bicycle-crunches",
            
            // --- SUPERMAN ---
            "superman hold": "superman-hold",
            "superman": "superman-hold",
            
            // --- BEAR CRAWL ---
            "bear crawl": "bear-crawl",
            "bear": "bear-crawl",
            
            // --- ARM CIRCLES ---
            "arm circles": "arm-circles",
            "arm circle": "arm-circles",
            "circles": "arm-circles",
            "circle": "arm-circles",
            
            // --- DONKEY KICKS ---
            "donkey kicks": "donkey-kicks",
            "donkey kick": "donkey-kicks",
            "donkey": "donkey-kicks",
            "kicks": "donkey-kicks",
            "kick": "donkey-kicks",

            // --- SHOULDER SHRUG ---
            "shoulder shrug": "shoulder-shrug",
            "shoulder shrugs": "shoulder-shrug",
            "shrugs": "shoulder-shrug",
            "shrug": "shoulder-shrug",
            "traps": "shoulder-shrug",

            // --- PULL UPS ---
            "pull ups": "pullups",
            "pull up": "pullups",
            "pullups": "pullups",
            "pullup": "pullups",
            "chin up": "pullups",

            // --- CRUNCHES ---
            "crunches": "crunches",
            "crunch": "crunches",
            "abs": "crunches",
            "ab crunch": "crunches",

            // --- DEAD BUG ---
            "dead bug": "dead-bug",
            "deadbug": "dead-bug"
        };

        for (let key in exercises) {
            if (text.includes(key)) {
                const exerciseName = exercises[key];
                actions.push({ type: "set_exercise", exercise: exerciseName });
                
                const displayName = exerciseName.replace(/-/g, " ").replace(/_/g, " ");
                reply = `Switching to ${displayName}.`;
                
                return { actions, reply }; // Return immediately
            }
        }

        // -------------------------
        // TIMER COMMANDS
        // -------------------------

        const numberMatch = text.match(/\d+/);
        const number = numberMatch ? parseInt(numberMatch[0]) : null;

        if (number && (text.includes("second") || text.includes("sec"))) {
            actions.push({ type: "timer", value: number, unit: "seconds" });
            reply = `Starting a ${number} second timer.`;
            return { actions, reply };
        }

        if (number && (text.includes("minute") || text.includes("min"))) {
            actions.push({ type: "timer", value: number, unit: "minutes" });
            reply = `Starting a ${number} minute timer.`;
            return { actions, reply };
        }

        // Default timer
        if ((text.includes("timer") || text.includes("rest")) && !number) {
            actions.push({ type: "timer", value: 30, unit: "seconds" });
            reply = "Starting a 30 second timer.";
            return { actions, reply };
        }

        // -------------------------
        // HELP PAGE CONTROL
        // -------------------------

        if (text.includes("open help") || text.includes("show help") || text.includes("help page") || text.includes("what can i say")) {
            actions.push({ type: "open_help" });
            reply = "Opening help page.";
            return { actions, reply };
        }

        if (text.includes("close help") || text.includes("exit help") || text.includes("hide help") || text.includes("go back")) {
            actions.push({ type: "close_help" });
            reply = "Closing help page.";
            return { actions, reply };
        }

        // -------------------------
        // TIPS AND GUIDANCE
        // -------------------------

        if (text.includes("tip") || text.includes("tips") || text.includes("form") || text.includes("help me")) {
            actions.push({ type: "tips" });
            reply = "Here are some form tips for your current exercise.";
            return { actions, reply };
        }

        // -------------------------
        // WORKOUT SUMMARY
        // -------------------------

        if (text.includes("summary") || text.includes("stats")) {
            actions.push({ type: "summary" });
            reply = "Here's your workout summary.";
            return { actions, reply };
        }

        // -------------------------
        // GENERAL HELP / COMMANDS
        // -------------------------
        
        if (text.includes("help") || text.includes("command")) {
            reply = "You can say: Start workout, Next exercise, Timer for 30 seconds, or name any exercise like Squats or Pushups.";
            return { actions, reply };
        }

        // -------------------------
        // CONVERSATIONAL
        // -------------------------

        if (text.includes("thank you") || text.includes("thanks")) {
            reply = "You're welcome! Keep pushing!";
            return { actions, reply };
        }

        if (text.includes("pause") || text.includes("wait")) {
            reply = "Paused. Say 'start' to resume.";
            return { actions, reply };
        }

        console.log("[AILocal] No command matched for:", text);
        reply = "I didn't understand that.";
        
        return { actions, reply };
    }

    return { handleTranscript };

})();