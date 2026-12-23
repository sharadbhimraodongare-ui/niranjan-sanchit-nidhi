# निरंजन संस्थान एकनाथवाडी – संचित निधी

## या आवृत्तीत काय आहे
- मोबाईल OTP लॉगिन
- प्रशासक म्हणून सदस्य जोडणे / काढणे
- ₹100 दरमहा पूर्वनियोजित रक्कम (प्रशासक बदलू शकतो)
- एकाच नोंदीत अनेक महिन्यांची जमा
- जमा तारीख निवडणे
- सदस्याला स्वतःच्या नोंदी; प्रशासकाला सर्व नोंदी
- CSV अहवाल आणि प्रिंट/PDF

## महत्त्वाची अपूर्ण कामे
ही प्रारंभिक आवृत्ती आहे; अजून उत्पादनासाठी पूर्ण तपासणी आवश्यक आहे. महिन्यानुसार बाकी/थकबाकी मोजणी, दुहेरी नोंद प्रतिबंध, अधिकृत प्रशासक भूमिका (custom claims), डेटा validation, वापरकर्ता चाचणी आणि hosting deployment करणे बाकी आहे. Firestore Rules deploy केल्याशिवाय ॲप चालणार नाही.

## चालवण्यासाठी
1. Node.js LTS असलेल्या संगणकावर हा ZIP extract करा.
2. Terminal मध्ये या फोल्डरमध्ये `npm install` करा.
3. `npm run dev` चालवा.
4. Hosting साठी `npm run build` करून `dist` फोल्डर deploy करा.

## Firebase सेटअप
- Authentication > Sign-in method > Phone Enabled असावे.
- Firestore Database तयार असावा.
- Firestore > Rules मध्ये `firestore.rules` मधील नियम तपासूनच Publish करा.
- Firebase Console > Authentication > Settings > Authorized domains मध्ये hosting domain जोडा.

## सुरक्षितता
प्रशासकाचा फोन नंबर `src/App.jsx` आणि `firestore.rules` मध्ये आहे. तो तुमचा अधिकृत नंबर आहे याची खात्री करा. नियम publish करण्यापूर्वी तपासा. Firebase Phone Auth साठी SMS quota/billing लागू होऊ शकते. कोणालाही OTP किंवा पासवर्ड देऊ नका.
