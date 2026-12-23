/** Hindi for the screens department staff use. The English phrase is the key, so anything missing just stays English. */
export type Lang = "en" | "hi";

export const HI: Record<string, string> = {
  // Menu and account
  "My work": "मेरा काम", "Tickets": "टिकट", "Mess": "मेस", "More": "और",
  "My Jobs": "मेरे काम", "Advanced view": "पूरा बोर्ड", "All Tickets": "सभी टिकट", "Mess menu": "मेस मेन्यू", "Mess checks": "मेस जाँच",
  "Profile": "प्रोफ़ाइल", "Sign out": "साइन आउट", "Open account menu": "खाता मेन्यू खोलें", "Open menu": "मेन्यू खोलें",
  "Notifications": "सूचनाएँ", "You're all caught up": "कोई नई सूचना नहीं", "Ticket updates and answers to your questions will show up here.": "टिकट के अपडेट यहाँ दिखेंगे।",
  // Statuses, priorities, categories, departments
  "Submitted": "दर्ज", "Assigned": "सौंपा गया", "In Progress": "काम जारी", "Resolved": "हल हुआ", "Closed": "बंद", "Reported": "दर्ज", "Note": "नोट", "Reopened": "दोबारा खुला", "Merged": "जोड़ा गया",
  "Urgent": "अर्जेंट", "High": "ऊँची", "Medium": "मध्यम", "Low": "कम",
  "Plumbing": "प्लंबिंग", "Water Supply": "पानी", "Electricity": "बिजली", "Cleanliness": "सफ़ाई", "Internet": "इंटरनेट", "Laundry": "लॉन्ड्री", "Room Repair": "कमरे की मरम्मत", "Gym": "जिम", "Sports": "खेल", "Mess Food": "मेस का खाना", "Other": "अन्य",
  "Estate / Maintenance": "एस्टेट / रखरखाव", "Electrical Maintenance": "बिजली रखरखाव", "Housekeeping": "हाउसकीपिंग", "IT Cell": "आईटी सेल", "Mess In-charge": "मेस प्रभारी", "Warden (manual triage)": "वार्डन",
  // Badges
  "Confidential": "गोपनीय", "Escalated": "आगे भेजा गया", "Auto-assigned": "अपने-आप सौंपा", "Reassigned": "दोबारा सौंपा", "Waiting on parts": "सामान का इंतज़ार",
  "Affects whole floor": "पूरी मंज़िल पर असर", "Affects whole building": "पूरी इमारत पर असर", "Not moderated": "जाँच नहीं हुई", "Duplicate?": "दोहराया हुआ?",
  // Board and lists
  "Ticket Board": "टिकट बोर्ड", "Your department": "आपका विभाग", "Assign tickets, update status and review possible duplicates.": "टिकट सौंपें, स्थिति बदलें और दोहराए टिकट देखें।",
  "Open": "खुले", "Possible duplicates": "संभावित दोहराव", "Resolved today": "आज हल हुए", "Resolved by me": "मेरे हल किए", "My average rating": "मेरी औसत रेटिंग", "from {n} ratings": "{n} रेटिंग से",
  "Search CC-1004 or text…": "CC-1004 या शब्द खोजें…", "Filters": "फ़िल्टर", "Narrow down the tickets list.": "टिकट सूची छोटी करें।", "Clear filters": "फ़िल्टर हटाएँ", "Clear": "हटाएँ",
  "Board": "बोर्ड", "List": "सूची", "Category": "श्रेणी", "Department": "विभाग", "Priority": "प्राथमिकता", "Building": "इमारत", "Module": "भाग",
  "All categories": "सभी श्रेणियाँ", "All departments": "सभी विभाग", "All priorities": "सभी प्राथमिकताएँ", "All buildings": "सभी इमारतें", "All modules": "सभी भाग",
  "Duplicates only": "सिर्फ़ दोहराए", "Escalated only": "सिर्फ़ आगे भेजे", "Nothing here": "कुछ नहीं",
  "Tip: drag a card to another column, or use the ••• menu on a card.": "कार्ड को दूसरे कॉलम में खींचें, या ••• मेन्यू दबाएँ।",
  "No open tickets": "कोई खुला टिकट नहीं", "No tickets match these filters": "इन फ़िल्टर से कोई टिकट नहीं मिला", "New complaints for your team appear here instantly.": "नई शिकायतें यहाँ तुरंत दिखेंगी।", "Try clearing a filter or the search.": "फ़िल्टर या खोज हटाकर देखें।",
  "Ticket": "टिकट", "Title": "शीर्षक", "Status": "स्थिति", "Age": "कब", "SLA": "समय-सीमा", "Location": "जगह", "Assignee": "किसे सौंपा", "Rating": "रेटिंग",
  "Unassigned": "किसी को नहीं सौंपा", "Move ticket": "टिकट आगे बढ़ाएँ", "Move to": "यहाँ भेजें", "Awaiting student confirmation": "छात्र की पुष्टि बाकी", "Closed · not rated": "बंद · रेटिंग नहीं",
  "SLA paused": "टाइमर रुका", "Overdue {t}": "{t} की देरी", "{t} left": "{t} बाकी",
  "I'm on leave": "मैं छुट्टी पर हूँ", "On leave — tap to return": "छुट्टी पर — लौटने के लिए दबाएँ", "Welcome back — you'll get new tickets again": "वापसी पर स्वागत — नए टिकट फिर मिलेंगे", "You're on leave — new tickets will skip you": "आप छुट्टी पर हैं — नए टिकट नहीं मिलेंगे",
  // History page
  "History": "इतिहास", "Every ticket you can see — including Closed and Merged — with ratings.": "आपके सभी टिकट, बंद और जोड़े गए भी।",
  "Ticket no. or text": "टिकट नंबर या शब्द", "All statuses": "सभी स्थितियाँ", "Anyone": "कोई भी", "Reported from": "कब से", "Reported to": "कब तक", "Any": "कोई भी", "Closed, not rated": "बंद, रेटिंग नहीं", "Apply": "लागू करें",
  "No tickets match": "कोई टिकट नहीं मिला", "Try a wider date range or clear the filters.": "तारीख़ें बढ़ाएँ या फ़िल्टर हटाएँ।", "{n} tickets": "{n} टिकट",
  // Ticket popup
  "Loading ticket…": "टिकट खुल रहा है…", "Read-only": "सिर्फ़ देखें", "Actions": "काम", "Assigned to": "किसे सौंपा", "Move status": "स्थिति बदलें",
  "Waiting for the student to confirm.": "छात्र की पुष्टि का इंतज़ार।", "This ticket is read-only.": "यह टिकट सिर्फ़ देखने के लिए है।",
  "Resume work": "काम फिर शुरू करें", "Waiting for parts / external": "सामान / बाहरी मदद का इंतज़ार", "Waiting for parts / external dependency": "सामान या बाहरी मदद का इंतज़ार", "The SLA timer is paused.": "टाइमर रुका हुआ है।",
  "The SLA timer pauses until you resume work; the waiting time is added back to the deadline.": "काम फिर शुरू करने तक टाइमर रुका रहेगा।",
  "What are you waiting for? e.g. New tap washer ordered, arrives tomorrow.": "किस चीज़ का इंतज़ार है? जैसे: नया वॉशर कल आएगा।", "Pause the timer": "टाइमर रोकें",
  "Add a note": "नोट लिखें", "Message the student sees in their timeline": "यह संदेश छात्र को दिखेगा", "Internal note — only staff can see this": "अंदरूनी नोट — सिर्फ़ स्टाफ़ को दिखेगा", "Visible to the student": "छात्र को दिखे", "Add note": "नोट जोड़ें", "Add internal note": "अंदरूनी नोट जोड़ें",
  "Correct the AI (override category / department / priority)": "AI को सुधारें (श्रेणी / विभाग / प्राथमिकता)", "Field": "क्या बदलें", "Current: {v}": "अभी: {v}", "Reason (required)": "कारण (ज़रूरी)", "Changing the department reroutes the ticket to that team (and releases the current assignee).": "विभाग बदलने पर टिकट उस टीम को जाएगा।", "Save override": "बदलाव सहेजें",
  "Escalation": "आगे भेजना", "Escalate to Dean": "डीन को भेजें",
  "Duplicate review": "दोहराव की जाँच", "Possible duplicate of": "शायद इसी का दोहराव:", "another ticket": "दूसरा टिकट", "{n}% similar": "{n}% मिलता-जुलता", "This ticket": "यह टिकट", "Original": "पहला टिकट", "Not a duplicate": "दोहराव नहीं है", "Merge into {t}": "{t} में जोड़ें",
  "Reported {d}": "दर्ज: {d}", "No photo": "फ़ोटो नहीं", "{n} students": "{n} छात्र", "{n} students affected": "{n} छात्र प्रभावित",
  "Merged into {t} — open the original": "{t} में जोड़ा गया — पहला टिकट खोलें",
  "AI analysis": "AI की जाँच", "Details incomplete — the student didn't answer every follow-up question. You may need to contact them.": "जानकारी अधूरी है — छात्र से पूछना पड़ सकता है।",
  "Extracted issue": "समस्या", "Summary": "सार", "AI was unavailable — the student filled these in by hand.": "AI उपलब्ध नहीं था — छात्र ने खुद भरा।",
  "Photo analysis": "फ़ोटो की जाँच", "Observed:": "दिखा:", "Matches the complaint": "शिकायत से मेल खाती है", "Doesn't match the complaint": "शिकायत से मेल नहीं खाती",
  "Original complaint": "मूल शिकायत", "English translation": "अंग्रेज़ी अनुवाद", "Reporter": "किसने बताया", "Student": "छात्र", "No profile details": "कोई जानकारी नहीं", "Full history (staff view)": "पूरा इतिहास",
  // Move dialog
  "Assign to": "किसे सौंपें", "Choose staff": "स्टाफ़ चुनें", "Note for the student": "छात्र के लिए नोट", "(optional)": "(ज़रूरी नहीं)", "Optional note": "नोट (ज़रूरी नहीं)", "This appears in the student's progress history.": "यह छात्र को दिखेगा।", "Move to {s}": "{s} करें",
  "{t} moved to {s}": "{t}: {s}", "Could not move the ticket. Please try again.": "टिकट नहीं बदला। दोबारा कोशिश करें।", "Something went wrong. Please try again.": "कुछ गड़बड़ हुई। दोबारा कोशिश करें।",
  "Ticket assigned": "टिकट सौंपा गया", "Marked as not a duplicate": "दोहराव नहीं — दर्ज", "Ticket unassigned": "टिकट हटाया गया", "Work resumed — SLA timer running": "काम फिर शुरू", "Ticket on hold — SLA timer paused": "टिकट रोका गया", "Note sent to the student": "नोट छात्र को भेजा", "Internal note added": "अंदरूनी नोट जुड़ा", "Escalated to the Dean": "डीन को भेजा", "{f} updated": "{f} बदला गया",
  // Mess menu
  "Keep the weekly menu and serving times up to date, and see how students rate each meal.": "हफ़्ते का मेन्यू और समय सही रखें, और रेटिंग देखें।",
  "Edit menu": "मेन्यू बदलें", "Ratings": "रेटिंग", "Upload menu photo": "मेन्यू की फ़ोटो डालें", "Take a straight-on photo of the printed chart. The AI fills the grid below; nothing is saved until you press Save.": "छपे चार्ट की सीधी फ़ोटो लें। AI नीचे भर देगा; सेव दबाने तक कुछ नहीं बदलेगा।",
  "Choose photo": "फ़ोटो चुनें", "Reading the chart…": "चार्ट पढ़ा जा रहा है…", "Imported from the photo — check every day for mistakes (dish names, veg / non-veg), then press Save.": "फ़ोटो से भरा गया — हर दिन जाँचें, फिर सेव दबाएँ।",
  "Monday": "सोमवार", "Tuesday": "मंगलवार", "Wednesday": "बुधवार", "Thursday": "गुरुवार", "Friday": "शुक्रवार", "Saturday": "शनिवार", "Sunday": "रविवार",
  "Mon": "सोम", "Tue": "मंगल", "Wed": "बुध", "Thu": "गुरु", "Fri": "शुक्र", "Sat": "शनि", "Sun": "रवि",
  "Breakfast": "नाश्ता", "Lunch": "दोपहर का खाना", "Snacks": "शाम का नाश्ता", "Dinner": "रात का खाना",
  "Dish name": "खाने का नाम", "Remove dish": "हटाएँ", "Or choose…": "या यह…", "+ Add “or choose” alternative": "+ दूसरा विकल्प जोड़ें", "No dishes yet.": "अभी कुछ नहीं।", "Add dish": "और जोड़ें",
  "Serving times": "खाने का समय", "Served every day with all meals": "हर खाने के साथ रोज़", "Separate with commas.": "कॉमा से अलग करें।", "Footer note": "नीचे का नोट", "Save menu": "मेन्यू सेव करें", "Menu saved. Students see it now.": "मेन्यू सेव हो गया।",
  "No ratings yet": "अभी कोई रेटिंग नहीं", "Students can rate a meal once it has started. Ratings from the last 30 days show up here.": "पिछले 30 दिन की रेटिंग यहाँ दिखेंगी।", "Overall · 30 days": "कुल · 30 दिन", "{n} ratings": "{n} रेटिंग", "By day and meal": "दिन और खाने के हिसाब से", "Day": "दिन", "All": "सब",
  "Lowest-rated dishes": "सबसे कम पसंद", "A dish is scored by the meals it was served in (at least 2 ratings).": "कम से कम 2 रेटिंग वाले खाने।", "Not enough ratings yet.": "अभी काफ़ी रेटिंग नहीं।", "What students say": "छात्र क्या कहते हैं", "Liked": "पसंद", "Complaints": "शिकायतें", "Suggestion:": "सुझाव:",
  "A summary appears once there are 3 comments ({n} so far).": "3 टिप्पणियों के बाद सार दिखेगा (अभी {n})।", "The AI summary isn't available right now. It will be tried again on the next visit.": "AI सार अभी उपलब्ध नहीं है।",
  // Mess checks history
  "What the student committee checked and what was missed.": "छात्र समिति ने क्या जाँचा और क्या छूटा।", "{n} missed": "{n} छूटे", "Mess closed": "मेस बंद", "No checks on this day.": "इस दिन कोई जाँच नहीं।", "← Older": "← पुराने", "Newer →": "नए →",
  "Passed": "ठीक", "Failed": "ठीक नहीं", "Missed": "छूट गया", "Not open yet": "अभी शुरू नहीं", "Waiting to be checked": "जाँच बाकी", "Checks had not started": "जाँच शुरू नहीं हुई थी", "You": "आप", "Photo deleted after 60 days": "60 दिन बाद फ़ोटो हटा दी गई",
  "✓ Checked": "✓ जाँचा गया", "! Problem found": "! कमी मिली", "Cutting": "कटाई", "Cooking": "पकाना", "Final": "अंतिम जाँच",
  "Vegetables cut properly and cleanly": "सब्ज़ियाँ साफ़ और सही कटी", "Clean kitchen and counters": "रसोई और काउंटर साफ़", "Hygiene": "स्वच्छता", "Caps and gloves": "टोपी और दस्ताने", "Food cooked and tasted": "खाना पका और चखा गया", "Matches the menu": "मेन्यू के अनुसार", "Drinking water": "पीने का पानी",
  // Profile
  "Account": "खाता", "Your details and where we send ticket updates.": "आपकी जानकारी।", "Your details": "आपकी जानकारी", "Name": "नाम", "Role": "पद", "Staff": "स्टाफ़",
  "Settings": "सेटिंग", "Theme": "रंग-रूप", "Light": "हल्का", "Dark": "गहरा", "System": "फ़ोन जैसा", "Language": "भाषा",
  "College email": "कॉलेज ईमेल", "Ticket updates are emailed here. It must be a college address (@{d}).": "टिकट के अपडेट यहाँ आते हैं। कॉलेज का पता होना चाहिए (@{d})।", "Email address": "ईमेल", "Save email": "ईमेल सेव करें", "Email updated.": "ईमेल बदल गया।", "No email saved yet, so you will not get email updates.": "ईमेल नहीं है, इसलिए अपडेट नहीं आएँगे।",
  "WhatsApp updates": "WhatsApp अपडेट", "Save your number so staff can reach you on WhatsApp. Automated alerts are coming soon.": "अपना नंबर सेव करें। अपने-आप अलर्ट जल्द आएँगे।", "WhatsApp number": "WhatsApp नंबर", "Automated WhatsApp alerts — coming soon": "अपने-आप WhatsApp अलर्ट — जल्द", "Save WhatsApp settings": "WhatsApp सेव करें", "WhatsApp settings saved.": "सेव हो गया।",
  "Phone notifications & app": "फ़ोन अलर्ट और ऐप", "Get a notification on this phone the moment a job is assigned to you. Staff rarely check email, so turn this on.": "काम मिलते ही इस फ़ोन पर अलर्ट पाने के लिए इसे चालू करें।",
};

Object.assign(HI, {
  "Status": "स्थिति", "No updates yet.": "अभी कोई अपडेट नहीं।", "Staff only": "सिर्फ़ स्टाफ़",
  "Ticket submitted": "टिकट दर्ज हुआ", "Status changed": "स्थिति बदली", "Internal note": "अंदरूनी नोट", "Directive from the Dean": "डीन का निर्देश", "Note from staff": "स्टाफ़ का नोट",
  "Flagged as possible duplicate": "शायद दोहराया हुआ", "Merged into another ticket": "दूसरे टिकट में जोड़ा गया", "Duplicate merged in": "दोहराया टिकट जोड़ा गया", "Details corrected by staff": "स्टाफ़ ने जानकारी सुधारी", "Reopened — not fixed yet": "दोबारा खुला — अभी ठीक नहीं", "Rated": "रेटिंग दी", "Another student has this problem": "एक और छात्र को यही समस्या",
  "Warden": "वार्डन", "Dean of Student Affairs": "डीन", "Security Officer": "सुरक्षा अधिकारी", "Security Office": "सुरक्षा कार्यालय",
  "Send update on WhatsApp": "WhatsApp पर अपडेट भेजें", "Share on WhatsApp": "WhatsApp पर भेजें", "Safety hazard": "सुरक्षा खतरा",
  "Live": "लाइव", "Connecting…": "जुड़ रहा है…", "Updates appear automatically": "अपडेट अपने-आप आते हैं", "Connecting to live updates…": "लाइव अपडेट से जुड़ रहा है…",
  "Recurring": "बार-बार", "Reopened twice": "दो बार दोबारा खुला", "SLA breached": "समय-सीमा टूटी", "Manual": "हाथ से", "Safety report": "सुरक्षा रिपोर्ट", "open": "खुला", "acknowledged": "देख लिया", "resolved": "हल",
  "English": "अंग्रेज़ी", "me": "मैं", "on leave": "छुट्टी पर", "Hindi": "हिंदी", "New ticket {t} in {c}": "नया टिकट {t}: {c}", "Deadline moved to the past — now run the SLA check": "समय-सीमा बदली गई", "Ticket reopened": "टिकट दोबारा खोला",
  "Lost & Found": "खोया-पाया", "Lost & Found desk": "खोया-पाया डेस्क", "Updates": "अपडेट", "Notices": "नोटिस", "Notification log": "सूचना लॉग",
  "Ragging": "रैगिंग", "Harassment / Bullying": "उत्पीड़न", "Threat / Fight / Violence": "धमकी / झगड़ा / हिंसा", "Theft / Lost item": "चोरी / खोया सामान", "Unauthorized entry / Suspicious person": "अनजान या संदिग्ध व्यक्ति", "Other safety concern": "अन्य सुरक्षा चिंता",
  "Hostel & Campus": "हॉस्टल और कैंपस", "Safety & Security": "सुरक्षा",
});

Object.assign(HI, {
  "Dashboard": "डैशबोर्ड", "Overview": "सारांश", "Jobs": "काम", "Menu": "मेन्यू", "Checks": "जाँच",
  "Mess": "मेस", "Girls Mess": "गर्ल्स मेस", "Old Hostel Mess": "पुराना हॉस्टल मेस", "New Hostel Mess": "नया हॉस्टल मेस",
  "Today's checks": "आज की जाँच", "{d} of {n} checked": "{n} में से {d} जाँचे", "Ready for check": "जाँच के लिए तैयार", "Open this check now?": "यह जाँच अभी खोलें?", "Yes, open now": "हाँ, अभी खोलें", "Cancel": "रद्द करें",
  "Opened. Committee members have been told.": "खोल दिया। समिति को बता दिया गया।", "Open now": "अभी खुली", "Closed for today": "समय खत्म", "Opened early by {n}": "{n} ने पहले खोला", "Nothing to check": "जाँचने को कुछ नहीं",
  "Open mess tickets": "खुले मेस टिकट", "No open mess tickets.": "कोई खुला मेस टिकट नहीं।", "Overdue": "देरी", "Missed this week": "इस हफ़्ते छूटे", "Nothing missed this week.": "इस हफ़्ते कुछ नहीं छूटा।",
  "Meal ratings · 30 days": "खाने की रेटिंग · 30 दिन", "See all ratings": "सभी रेटिंग देखें", "Overall": "कुल", "Mess checks are not set up yet.": "मेस जाँच अभी शुरू नहीं हुई।",
  "Only the mess in-charge can do this.": "यह सिर्फ़ मेस प्रभारी कर सकते हैं।", "Already opened.": "पहले ही खोला जा चुका है।", "This check is already open or over.": "यह जाँच पहले से खुली या खत्म है।",
  "There are no committee members yet. Ask the warden to add them.": "अभी कोई समिति सदस्य नहीं है। वार्डन से जोड़ने को कहें।", "The mess is marked closed today.": "आज मेस बंद है।",
});

Object.assign(HI, {
  "Checked by warden": "वार्डन ने जाँचा", "Checked by committee": "समिति ने जाँचा", "Checked by committee and warden": "समिति और वार्डन ने जाँचा", "Warden": "वार्डन",
  "Food finished": "खाना खत्म", "Food finished ({meal})": "खाना खत्म ({meal})", "A student reported it. Tap to reply.": "एक छात्र ने बताया है। जवाब देने के लिए टैप करें।",
  "{n} students": "{n} छात्र", "since {t}": "{t} से", "You said about {n} minutes.": "आपने लगभग {n} मिनट बताया।", "How long until more food?": "और खाना कितनी देर में?",
  "min": "मिनट", "Food is back": "खाना आ गया", "False alarm": "गलत सूचना", "Yes, false alarm": "हाँ, गलत सूचना", "Who reported it": "किसने बताया", "first to report": "सबसे पहले बताया",
  "Food finished · last {n} days": "खाना खत्म · पिछले {n} दिन", "Average wait: {n} min": "औसत इंतज़ार: {n} मिनट", "No alerts.": "कोई सूचना नहीं।",
  "replied in {n} min, promised {e} min": "{n} मिनट में जवाब, {e} मिनट बताया", "no reply": "जवाब नहीं", "food back after {n} min": "{n} मिनट बाद खाना आया", "false alarm": "गलत सूचना", "not confirmed": "पुष्टि नहीं",
  "Food alerts are not set up yet. Run supabase/mess-food.sql.": "खाने की सूचना अभी शुरू नहीं हुई। supabase/mess-food.sql चलाएँ।",
  "Choose a time.": "समय चुनें।", "This alert is already closed.": "यह सूचना पहले ही बंद है।",
});

Object.assign(HI, { "1 student": "1 छात्र" });

const HI_DAYS: Record<string, string> = { Mon: "सोम", Tue: "मंगल", Wed: "बुध", Thu: "गुरु", Fri: "शुक्र", Sat: "शनि", Sun: "रवि" };
const HI_MONTHS: Record<string, string> = { Jan: "जनवरी", Feb: "फ़रवरी", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अगस्त", Sep: "सितंबर", Sept: "सितंबर", Oct: "अक्टूबर", Nov: "नवंबर", Dec: "दिसंबर" };
const HI_MEALS: Record<string, string> = { breakfast: "नाश्ता", lunch: "दोपहर का खाना", snacks: "शाम का नाश्ता", dinner: "रात का खाना" };

/**
 * The text the app writes on a mess check ticket (title, header line, item names, history notes) in Hindi.
 * What the committee member typed stays as typed. Text that isn't from a mess check is returned unchanged.
 */
export function messText(lang: Lang, text: string): string {
  if (lang !== "hi" || !/^(Mess check failed:|Failed mess check\.|Another check failed\.|.+ Mess (breakfast|lunch|snacks|dinner) check\.)/.test(text)) return text;
  return text
    .split("\n")
    .map((line) => {
      const title = line.match(/^Mess check failed: (\w+), (\w{3}),? (\d+) (\w+)$/);
      if (title) return `मेस जाँच में कमी: ${HI_MEALS[title[1]] ?? title[1]}, ${HI_DAYS[title[2]] ?? title[2]} ${title[3]} ${HI_MONTHS[title[4]] ?? title[4]}`;
      const header = line.match(/^(.+ Mess) (\w+) check\.$/);
      if (header) return `${HI[header[1]] ?? header[1]}: ${HI_MEALS[header[2]] ?? header[2]} की जाँच।`;
      const item = line.match(/^(Failed mess check\. |Another check failed\. )?([^:]+): (.*)$/);
      if (!item) return line;
      const lead = item[1] ? (item[1].startsWith("Another") ? "एक और कमी। " : "मेस जाँच में कमी। ") : "";
      return `${lead}${HI[item[2]] ?? item[2]}: ${item[3]}`;
    })
    .join("\n");
}

export function translate(lang: Lang, text: string, vars?: Record<string, string | number>): string {
  const out = (lang === "hi" && HI[text]) || text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : out;
}
