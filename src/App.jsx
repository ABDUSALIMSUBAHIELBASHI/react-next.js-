import { useEffect, useState } from 'react'
import AdminDashboard from './AdminDashboard'
import ChatPage from './ChatPage'
import portrait from './assets/portrait.jpeg'
import { apiUrl } from './apiUrl'
import './App.css'

const translations = {
  en: {
    navHome: 'Home', navAbout: 'About', navServices: 'Services', navSkills: 'Skills', navProjects: 'Projects', navContact: 'Contact',
    language: 'Language', availability: 'Open to work', contactEyebrow: "LET'S BUILD SOMETHING", contactTitle: 'Contact Me',
    location: 'Location', email: 'Email', phone: 'Phone', whatsapp: 'WhatsApp', whatsappMessage: 'Hello, I would like to get in touch.', availabilityLabel: 'Availability', availabilityValue: 'Open to freelance & full-time roles',
    aiAssistant: 'AI Assistant', chatWithAi: 'Chat with ChatGPT →', yourName: 'Your Name', namePlaceholder: 'How should I call you?',
    yourEmail: 'Your Email', emailPlaceholder: 'you@example.com', message: 'Message', messagePlaceholder: 'Tell me about your project...',
    sending: 'Sending...', send: '📨 Send Message', download: '📄 Download CV', success: 'Message sent successfully!',
    savedButEmailFailed: 'Your message was saved successfully and is available in the admin dashboard, but the email notification could not be delivered.',
    backendUnavailable: 'Message not sent: the backend is unavailable. Start it with npm run dev:all and check .env.local.',
    invalidResponse: 'Message not sent: the backend returned an invalid response. Check its terminal output.',
    databaseError: 'Message not sent: MongoDB could not save it. Check that MongoDB is running.',
    emailError: 'Message was saved to MongoDB, but the email notification was not sent. Check the Gmail app password.',
    tooMany: 'Too many messages. Please try again later.',
    invalidFields: 'Check the form fields and try again.',
    requestError: 'Message not sent. Please check the form and try again.',
  },
  ar: {
    navHome: 'الرئيسية', navAbout: 'نبذة عني', navServices: 'الخدمات', navSkills: 'المهارات', navProjects: 'المشاريع', navContact: 'اتصل بي',
    language: 'اللغة', availability: 'متاح للعمل', contactEyebrow: 'لنبنِ شيئًا مميزًا', contactTitle: 'تواصل معي',
    location: 'الموقع', email: 'البريد الإلكتروني', phone: 'الهاتف', whatsapp: 'واتساب', whatsappMessage: 'مرحبًا، أود التواصل معك.', availabilityLabel: 'التوفر', availabilityValue: 'متاح للعمل الحر والدوام الكامل',
    aiAssistant: 'مساعد الذكاء الاصطناعي', chatWithAi: 'تحدث مع ChatGPT ←', yourName: 'اسمك', namePlaceholder: 'ما الاسم الذي تفضله؟',
    yourEmail: 'بريدك الإلكتروني', emailPlaceholder: 'you@example.com', message: 'الرسالة', messagePlaceholder: 'أخبرني عن مشروعك...',
    sending: 'جارٍ الإرسال...', send: '📨 إرسال الرسالة', download: '📄 تنزيل السيرة الذاتية', success: 'تم إرسال الرسالة بنجاح!',
    savedButEmailFailed: 'تم حفظ رسالتك بنجاح وهي متاحة في لوحة الإدارة، لكن تعذر إرسال إشعار البريد الإلكتروني.',
    backendUnavailable: 'تعذر إرسال الرسالة: الخادم غير متاح. شغّله باستخدام npm run dev:all وتحقق من .env.local.',
    invalidResponse: 'تعذر إرسال الرسالة: استجابة الخادم غير صالحة. تحقق من نافذة الخادم.',
    databaseError: 'تعذر إرسال الرسالة: لم يتمكن MongoDB من حفظها. تحقق من تشغيل MongoDB.',
    emailError: 'تم حفظ الرسالة في MongoDB، لكن تعذر إرسال إشعار البريد الإلكتروني. تحقق من كلمة مرور تطبيق Gmail.',
    tooMany: 'عدد الرسائل كبير. يرجى المحاولة لاحقًا.',
    invalidFields: 'تحقق من الحقول وحاول مرة أخرى.',
    requestError: 'تعذر إرسال الرسالة. تحقق من النموذج وحاول مرة أخرى.',
  },
  fr: {
    navHome: 'Accueil', navAbout: 'À propos', navServices: 'Services', navSkills: 'Compétences', navProjects: 'Projets', navContact: 'Contact',
    language: 'Langue', availability: 'Disponible', contactEyebrow: 'CRÉONS QUELQUE CHOSE', contactTitle: 'Me contacter',
    location: 'Lieu', email: 'E-mail', phone: 'Téléphone', whatsapp: 'WhatsApp', whatsappMessage: 'Bonjour, je souhaite vous contacter.', availabilityLabel: 'Disponibilité', availabilityValue: 'Disponible en freelance et à temps plein',
    aiAssistant: 'Assistant IA', chatWithAi: 'Discuter avec ChatGPT →', yourName: 'Votre nom', namePlaceholder: 'Comment dois-je vous appeler ?',
    yourEmail: 'Votre e-mail', emailPlaceholder: 'vous@exemple.com', message: 'Message', messagePlaceholder: 'Parlez-moi de votre projet...',
    sending: 'Envoi en cours...', send: '📨 Envoyer le message', download: '📄 Télécharger le CV', success: 'Message envoyé avec succès !',
    savedButEmailFailed: 'Votre message a bien été enregistré et est disponible dans le tableau de bord, mais la notification par e-mail n’a pas pu être envoyée.',
    backendUnavailable: "Message non envoyé : le serveur est indisponible. Lancez npm run dev:all et vérifiez .env.local.",
    invalidResponse: "Message non envoyé : le serveur a renvoyé une réponse invalide. Vérifiez son terminal.",
    databaseError: "Message non envoyé : MongoDB n'a pas pu l'enregistrer. Vérifiez que MongoDB fonctionne.",
    emailError: "Le message a été enregistré dans MongoDB, mais l'e-mail n'a pas été envoyé. Vérifiez le mot de passe d'application Gmail.",
    tooMany: 'Trop de messages. Veuillez réessayer plus tard.',
    invalidFields: 'Vérifiez les champs du formulaire et réessayez.',
    requestError: "Message non envoyé. Vérifiez le formulaire et réessayez.",
  },
}

const pageTranslations = {
  en: {
    navigationLabel: 'Main navigation', menuOpen: 'Open navigation menu', menuClose: 'Close navigation menu',
    themeLight: 'Switch to light theme', themeDark: 'Switch to dark theme', themeToggle: 'Toggle theme',
    heroHello: "👋 Hello, I'm", heroRole: 'Full-Stack Developer · Web Designer · CS',
    heroDescription: 'I build modern, responsive, and user-friendly web applications — turning ideas into clean, functional digital products.',
    heroLocation: 'Kigali, Rwanda', hireMe: '💼 Hire Me', heroChat: '💬 Chat with AI', hearName: '🔊 Hear My Name', buildingIdeas: 'Building better ideas',
    portraitAlt: 'Portrait of Abdu Salim MR Push', collaborationAlt: 'Developers collaborating', codeAlt: 'Code on a computer screen',
    aboutEyebrow: 'A LITTLE ABOUT ME', aboutTitle: 'About Me',
    aboutParagraphs: [
      "I'm Abdu Salim MR Push, a passionate Full-Stack Developer and Web Designer based in Kigali, Rwanda. I specialize in building modern, responsive websites and web applications using HTML, CSS, JavaScript, React, Node.js, and MongoDB.",
      'I enjoy turning ideas into functional digital products, learning new technologies, and solving technical problems. Beyond coding, I have experience in English language teaching and communication.',
      "My mission: Better Code, Better Ideas, A Brighter Future. I'm currently creating courses and building real-world projects to help others learn Visual Studio Code and modern web development.",
    ],
    detailLabels: ['Name', 'Location', 'Role', 'Email', 'Phone', 'Freelance'],
    fullStackDeveloper: 'Full-Stack Developer', available: 'Available',
    servicesEyebrow: 'HOW I CAN HELP', servicesTitle: 'Services',
    serviceItems: [
      ['Web Development', 'Modern, responsive websites and web apps built with HTML, CSS, JavaScript, React, and Node.js.'],
      ['Web Design', 'Clean, user-friendly UI/UX designs focused on usability, accessibility, and modern aesthetics.'],
      ['Full-Stack Solutions', 'End-to-end applications with REST APIs, MongoDB databases, and secure authentication.'],
      ['English Teaching', 'Professional English communication and language training for students and professionals.'],
    ],
    technologyEyebrow: 'MY TOOLKIT', technologyTitle: 'Tools & Technologies I Use',
    learningResource: '📚 Learning Resource', nodeNotes: 'Complete Notes on Node.js', learningImageAlt: 'Code editor on a screen',
    nodeDescription: 'A comprehensive guide covering Node.js fundamentals, modules, Express, REST APIs, MongoDB integration, and building full-stack applications. Perfect for beginners and intermediate developers.',
    galleryEyebrow: 'MOMENTS & MILESTONES', galleryTitle: 'Professional Gallery',
    galleryItems: [
      ['Amalitech — Kigali, Rwanda', 'Our values: collaboration, excellence, diversity, integrity, and passion.'],
      ['DevFest 2025 — AI and Cloud', 'Google Developer Groups. Secure and scalable AI and cloud solutions.'],
      ['30 Years of Service in Rwanda', 'Celebrating three decades of impact and community building in Rwanda.'],
      ['Apps & Social Media', 'Exploring the apps and digital tools that connect and inspire us.'],
      ['Learn Visual Studio Code', 'Code editing, debugging, extensions, Git, and real projects.'],
      ['Amalitech Team', 'Collaboration and excellence in action.'],
      ['Professional Profile', 'Full-stack developer, web developer, and lifelong learner.'],
      ['DevFest Community', 'Together we learn, build, and grow.'],
      ['Programming Languages', 'JavaScript, Python, C, Java, PHP, TypeScript, and more.'],
      ['Developer Tools & Languages', 'A colorful collection of programming languages, frameworks, and developer tools.'],
      ['Amalitech Values', 'A visit celebrating collaboration, excellence, diversity, integrity, and passion.'],
      ['Developer Community Profile', 'A profile highlighting community, learning, and full-stack development.'],
      ['Tools for Building Software', 'A visual showcase of software, platforms, and creative developer tools.'],
      ['Software Development Graduation', 'Celebrating a shared software development milestone with teammates.'],
      ['DevFest 2025 Community', 'A group photo celebrating learning and the developer community at DevFest 2025.'],
      ['AI & Cloud at DevFest', 'A moment from an AI and cloud technology event.'],
      ['Developer at Work', 'Focused work at a laptop while building software.'],
      ['Amalitech Colleagues', 'A team photo celebrating collaboration and shared learning.'],
    ],
    skillsEyebrow: 'WHAT I WORK WITH', skillsTitle: 'Technical Skills',
    skillItems: [
      ['Frontend', 'HTML5, CSS3, JavaScript (ES6+), React, Responsive Design'],
      ['Backend', 'Node.js, Express.js, REST APIs'],
      ['Database', 'MongoDB, Mongoose'],
      ['Tools', 'Git, GitHub, VS Code, Figma, Tailwind CSS, Next.js'],
    ],
    projectsEyebrow: 'SELECTED WORK', projectsTitle: 'Projects',
    projectItems: [
      ['Next.js Web App', 'LIVE', 'Modern Next.js application with responsive design and optimized performance.'],
      ['Responsive Web App', 'LIVE', 'Fully responsive web application with modern UI and interactive components.'],
      ['GitHub Repositories', 'OPEN SOURCE', 'Explore open-source projects, code samples, and full-stack applications.'],
      ['AI Chat Assistant', 'LIVE', 'An AI-powered chat assistant for questions, coding help, and exploration.'],
      ['Graduation Album — Cohorts 3 & 4', 'PHOTO ALBUM', 'View the shared Alight Coding graduation album for cohorts 3 and 4 on Google Photos.'],
      ['Code Comment Practice', 'LIVE', 'Practice reading and commenting on code with an interactive coding-school exercise.'],
      ['Calculator Entry Demo', 'LIVE', 'An interactive calculator experience behind a username and password entry screen.'],
      ['Faycel Mohamed Ahmed Portfolio', 'LIVE', 'Portfolio for Faycel Mohamed Ahmed, a full-stack engineer and software architect.'],
      ['QR.ELAF — QR Code Generator', 'LIVE', 'Create, preview, share, and print QR codes for text or website links.'],
    ],
    communicationEyebrow: 'COMMUNICATION', languagesTitle: 'Languages',
    languageNames: ['English', 'Arabic (العربية)', 'French (Français)'],
    languageLevels: ['Fluent', 'Professional', 'Intermediate'],
    footerRights: 'All rights reserved.', backToTop: 'Back to top', vercelLabel: 'Vercel project',
    netlifyLabel: 'Netlify project', chatLabel: 'Chat with AI', emailLabel: 'Email', dashboardLabel: 'Admin dashboard',
    adminArea: 'PRIVATE AREA', adminTitle: 'Admin dashboard',
    adminLoginIntro: 'Sign in to review messages submitted through the portfolio contact form.',
    adminUsername: 'Username', adminPassword: 'Password', adminShowPassword: 'Show password', adminHidePassword: 'Hide password',
    adminSigningIn: 'Signing in…', adminSignIn: 'Sign in',
    adminMessagesTitle: 'Contact messages', adminMessagesIntro: 'Messages saved from your portfolio contact form.',
    adminRefresh: '↻ Refresh', adminRefreshing: 'Refreshing…', adminSignOut: 'Sign out',
    adminRecent: 'Recent messages', adminLatest: 'Showing the latest 100', adminLoading: 'Loading messages…',
    adminEmpty: 'No contact messages yet.', adminBack: '← Back to portfolio',
    adminChatHistory: 'Team chat history', adminChatHistoryIntro: 'Latest 100 private group chat messages and member reactions.',
    adminChatHistoryLoading: 'Loading team chat history…', adminChatHistoryEmpty: 'No team chat messages yet.',
    adminChatHistoryError: 'Could not load team chat history.', adminInvalidChatHistory: 'The backend returned an invalid chat history.',
    adminChatImage: 'Image attachment', adminChatNoReactions: 'No reactions',
    adminBackendUnavailable: 'The backend is unavailable.',
    adminNotConfigured: 'Admin sign-in is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in the project .env.local file.',
    adminCredentialsIncorrect: 'Username or password is incorrect.',
    adminSessionExpired: 'Your session expired. Please sign in again.',
    adminTooMany: 'Too many sign-in attempts. Please try again later.',
    adminInvalidResponse: 'The backend returned an invalid response.',
    adminInvalidMessageList: 'The backend returned an invalid message list.',
    adminLoadError: 'Could not load messages.', adminLoginError: 'Sign-in failed.',
    adminSignInResponseError: 'The backend returned an invalid sign-in response.',
    adminLogoutNotConfirmed: 'The server could not confirm sign-out. The local session was cleared.',
    adminLogoutUnavailable: 'The backend could not be reached to revoke the session. The local session was cleared.',
    chatInviteTitle: 'Private team chat',
    chatInviteOpen: 'Open team chat',
    chatInviteDescription: 'Create a single-use invitation for one team member, family member, or friend. Share it privately; it expires in 24 hours.',
    chatInviteeName: 'Invitee name',
    chatInviteCreate: 'Create invitation',
    chatInviteCreating: 'Creating…',
    chatInviteCopy: 'Copy link',
    chatInviteCreated: 'Invitation link created. Share it privately with this person.',
    chatInviteError: 'Could not create an invitation. Please try again.',
    chatInviteCopied: 'Invitation link copied.',
    chatInviteCopyError: 'Could not copy the link. Select and copy it manually.',
    adminDeleteMessage: 'Delete message',
    adminDeleteConfirm: 'Delete this message permanently? This cannot be undone.',
    adminDeleteNotFound: 'This message was not found. Refresh the list.',
    adminDeleteError: 'Could not delete the message. Please try again.',
    adminDeleting: 'Deleting…',
    profilePhotoTitle: 'Professional profile photo',
    profilePhotoDescription: 'Choose an image or take a photo. It will appear on your public portfolio.',
    profilePhotoChoose: 'Choose photo', profilePhotoTake: 'Take photo', profilePhotoCapture: 'Capture photo',
    profilePhotoCancelCamera: 'Cancel camera', profilePhotoUpload: 'Save photo', profilePhotoUploading: 'Saving photo…',
    profilePhotoAlt: 'Profile photo preview', profilePhotoSaved: 'Profile photo saved successfully.',
    profilePhotoTooLarge: 'The photo is too large. Choose a smaller image (maximum 2 MB after compression).',
    profilePhotoInvalid: 'Choose a valid image file, such as JPEG, PNG, or WebP.',
    profilePhotoReadFailed: 'The selected image could not be opened. Try another image.',
    profilePhotoUploadFailed: 'The profile photo could not be saved. Check MongoDB and try again.',
    profilePhotoRateLimited: 'Too many photo uploads. Please try again later.',
    profileCameraUnsupported: 'Camera access is not available in this browser.',
    profileCameraDenied: 'Camera permission was denied. Allow camera access and try again.',
    profileCameraFailed: 'The camera could not be started. Check that it is connected and not in use.',
  },
  ar: {
    navigationLabel: 'التنقل الرئيسي', menuOpen: 'فتح قائمة التنقل', menuClose: 'إغلاق قائمة التنقل',
    themeLight: 'التبديل إلى الوضع الفاتح', themeDark: 'التبديل إلى الوضع الداكن', themeToggle: 'تغيير المظهر',
    heroHello: '👋 مرحبًا، أنا', heroRole: 'مطور متكامل · مصمم ويب · علوم الحاسوب',
    heroDescription: 'أطوّر تطبيقات ويب حديثة وسريعة الاستجابة وسهلة الاستخدام، وأحوّل الأفكار إلى منتجات رقمية عملية وأنيقة.',
    heroLocation: 'كيغالي، رواندا', hireMe: '💼 وظّفني', heroChat: '💬 تحدث مع الذكاء الاصطناعي', hearName: '🔊 استمع إلى اسمي', buildingIdeas: 'نبني أفكارًا أفضل',
    portraitAlt: 'صورة عبدو سالم MR Push', collaborationAlt: 'مطوّرون يتعاونون', codeAlt: 'شيفرة برمجية على شاشة حاسوب',
    aboutEyebrow: 'نبذة بسيطة عني', aboutTitle: 'من أنا',
    aboutParagraphs: [
      'أنا عبدو سالم MR Push، مطور متكامل ومصمم ويب شغوف، أقيم في كيغالي، رواندا. أختص بتطوير مواقع وتطبيقات ويب حديثة ومتجاوبة باستخدام HTML وCSS وJavaScript وReact وNode.js وMongoDB.',
      'أستمتع بتحويل الأفكار إلى منتجات رقمية عملية، وتعلم التقنيات الجديدة، وحل المشكلات التقنية. ولدي أيضًا خبرة في تعليم اللغة الإنجليزية والتواصل.',
      'رسالتي: كود أفضل، وأفكار أفضل، ومستقبل أكثر إشراقًا. أعمل حاليًا على إعداد دورات ومشاريع واقعية لمساعدة الآخرين على تعلم Visual Studio Code وتطوير الويب الحديث.',
    ],
    detailLabels: ['الاسم', 'الموقع', 'المهنة', 'البريد الإلكتروني', 'الهاتف', 'العمل الحر'],
    fullStackDeveloper: 'مطور متكامل', available: 'متاح',
    servicesEyebrow: 'كيف أستطيع مساعدتك', servicesTitle: 'الخدمات',
    serviceItems: [
      ['تطوير الويب', 'مواقع وتطبيقات ويب حديثة ومتجاوبة باستخدام HTML وCSS وJavaScript وReact وNode.js.'],
      ['تصميم الويب', 'تصاميم واجهات وتجربة مستخدم واضحة وسهلة الاستخدام، مع التركيز على سهولة الوصول والمظهر العصري.'],
      ['حلول متكاملة', 'تطبيقات متكاملة تشمل واجهات REST وقواعد بيانات MongoDB ومصادقة آمنة.'],
      ['تعليم الإنجليزية', 'تدريب احترافي على التواصل باللغة الإنجليزية للطلاب والمهنيين.'],
    ],
    technologyEyebrow: 'أدواتي', technologyTitle: 'الأدوات والتقنيات التي أستخدمها',
    learningResource: '📚 مورد تعليمي', nodeNotes: 'ملاحظات شاملة حول Node.js', learningImageAlt: 'محرر برمجي على الشاشة',
    nodeDescription: 'دليل شامل لأساسيات Node.js والوحدات وExpress وواجهات REST وMongoDB وتطوير التطبيقات المتكاملة. مناسب للمبتدئين والمطورين ذوي الخبرة المتوسطة.',
    galleryEyebrow: 'لحظات ومحطات مهمة', galleryTitle: 'معرض الأعمال',
    galleryItems: [
      ['Amalitech — كيغالي، رواندا', 'قيمنا: التعاون والتميز والتنوع والنزاهة والشغف.'],
      ['DevFest 2025 — الذكاء الاصطناعي والسحابة', 'مجموعات مطوري Google. حلول آمنة وقابلة للتوسع للذكاء الاصطناعي والسحابة.'],
      ['30 عامًا من الخدمة في رواندا', 'نحتفل بثلاثة عقود من الأثر وبناء المجتمع في رواندا.'],
      ['التطبيقات ووسائل التواصل', 'استكشاف التطبيقات والأدوات الرقمية التي تجمعنا وتلهمنا.'],
      ['تعلم Visual Studio Code', 'تحرير التعليمات البرمجية وتصحيح الأخطاء والإضافات وGit والمشاريع الحقيقية.'],
      ['فريق Amalitech', 'التعاون والتميز في العمل.'],
      ['الملف المهني', 'مطور متكامل ومطور ويب ومتعلم مدى الحياة.'],
      ['مجتمع DevFest', 'نتعلم ونبني ونتطور معًا.'],
      ['لغات البرمجة', 'JavaScript وPython وC وJava وPHP وTypeScript وغيرها.'],
      ['أدوات المطورين ولغات البرمجة', 'مجموعة ملوّنة من لغات البرمجة وأطر العمل وأدوات المطورين.'],
      ['قيم Amalitech', 'زيارة تحتفي بالتعاون والتميز والتنوع والنزاهة والشغف.'],
      ['ملف مجتمع المطورين', 'ملف تعريفي يبرز المجتمع والتعلم وتطوير التطبيقات المتكاملة.'],
      ['أدوات تطوير البرمجيات', 'عرض مرئي للبرامج والمنصات وأدوات المطورين الإبداعية.'],
      ['التخرج في تطوير البرمجيات', 'الاحتفال بإنجاز مشترك في تطوير البرمجيات مع الزملاء.'],
      ['مجتمع DevFest 2025', 'صورة جماعية تحتفي بالتعلم ومجتمع المطورين في DevFest 2025.'],
      ['الذكاء الاصطناعي والسحابة في DevFest', 'لحظة من فعالية تقنية حول الذكاء الاصطناعي والحوسبة السحابية.'],
      ['مطور أثناء العمل', 'التركيز على العمل باستخدام الحاسوب المحمول أثناء تطوير البرمجيات.'],
      ['زملاء Amalitech', 'صورة للفريق تحتفي بالتعاون والتعلم المشترك.'],
    ],
    skillsEyebrow: 'مجالات عملي', skillsTitle: 'المهارات التقنية',
    skillItems: [
      ['الواجهة الأمامية', 'HTML5 وCSS3 وJavaScript (ES6+) وReact والتصميم المتجاوب'],
      ['الواجهة الخلفية', 'Node.js وExpress.js وواجهات REST'],
      ['قواعد البيانات', 'MongoDB وMongoose'],
      ['الأدوات', 'Git وGitHub وVS Code وFigma وTailwind CSS وNext.js'],
    ],
    projectsEyebrow: 'أعمال مختارة', projectsTitle: 'المشاريع',
    projectItems: [
      ['تطبيق ويب Next.js', 'مباشر', 'تطبيق Next.js حديث بتصميم متجاوب وأداء محسّن.'],
      ['تطبيق ويب متجاوب', 'مباشر', 'تطبيق ويب متجاوب بالكامل بواجهة عصرية ومكونات تفاعلية.'],
      ['مستودعات GitHub', 'مفتوح المصدر', 'استكشف مشاريع مفتوحة المصدر وأمثلة برمجية وتطبيقات متكاملة.'],
      ['مساعد محادثة ذكي', 'مباشر', 'مساعد محادثة مدعوم بالذكاء الاصطناعي للأسئلة والمساعدة البرمجية والاستكشاف.'],
      ['ألبوم التخرج — الدفعتان 3 و4', 'ألبوم صور', 'شاهد ألبوم تخرج Alight Coding المشترك للدفعتين الثالثة والرابعة على Google Photos.'],
      ['التدرب على التعليق البرمجي', 'مباشر', 'تدرّب على قراءة الشيفرة وإضافة التعليقات عبر تمرين تفاعلي لمدرسة برمجة.'],
      ['تجربة دخول الآلة الحاسبة', 'مباشر', 'تجربة تفاعلية لآلة حاسبة تبدأ بواجهة إدخال اسم مستخدم وكلمة مرور.'],
      ['معرض أعمال فيصل محمد أحمد', 'مباشر', 'معرض أعمال فيصل محمد أحمد، مهندس برمجيات متكامل ومهندس معماري للبرمجيات.'],
      ['QR.ELAF — مولّد رموز QR', 'مباشر', 'أنشئ رموز QR للنصوص وروابط المواقع، ثم اعرضها وشاركها واطبعها.'],
    ],
    communicationEyebrow: 'التواصل', languagesTitle: 'اللغات',
    languageNames: ['الإنجليزية', 'العربية', 'الفرنسية'],
    languageLevels: ['طليق', 'مستوى مهني', 'متوسط'],
    footerRights: 'جميع الحقوق محفوظة.', backToTop: 'العودة إلى الأعلى', vercelLabel: 'مشروع Vercel',
    netlifyLabel: 'مشروع Netlify', chatLabel: 'تحدث مع الذكاء الاصطناعي', emailLabel: 'البريد الإلكتروني', dashboardLabel: 'لوحة الإدارة',
    adminArea: 'منطقة خاصة', adminTitle: 'لوحة الإدارة',
    adminLoginIntro: 'سجّل الدخول لمراجعة الرسائل المرسلة عبر نموذج التواصل في الموقع.',
    adminUsername: 'اسم المستخدم', adminPassword: 'كلمة المرور', adminShowPassword: 'إظهار كلمة المرور', adminHidePassword: 'إخفاء كلمة المرور',
    adminSigningIn: 'جارٍ تسجيل الدخول…', adminSignIn: 'تسجيل الدخول',
    adminMessagesTitle: 'رسائل التواصل', adminMessagesIntro: 'الرسائل المحفوظة من نموذج التواصل في موقعك.',
    adminRefresh: '↻ تحديث', adminRefreshing: 'جارٍ التحديث…', adminSignOut: 'تسجيل الخروج',
    adminRecent: 'الرسائل الأخيرة', adminLatest: 'عرض أحدث 100 رسالة', adminLoading: 'جارٍ تحميل الرسائل…',
    adminEmpty: 'لا توجد رسائل بعد.', adminBack: '← العودة إلى الموقع',
    adminChatHistory: 'سجل دردشة الفريق', adminChatHistoryIntro: 'أحدث 100 رسالة خاصة وتفاعلات أعضاء الفريق.',
    adminChatHistoryLoading: 'جارٍ تحميل سجل الدردشة…', adminChatHistoryEmpty: 'لا توجد رسائل في دردشة الفريق بعد.',
    adminChatHistoryError: 'تعذر تحميل سجل دردشة الفريق.', adminInvalidChatHistory: 'أعاد الخادم سجل دردشة غير صالح.',
    adminChatImage: 'مرفق صورة', adminChatNoReactions: 'لا توجد تفاعلات',
    adminBackendUnavailable: 'الخادم غير متاح.',
    adminNotConfigured: 'لم يتم إعداد دخول الإدارة. أضف ADMIN_USERNAME وADMIN_PASSWORD إلى ملف .env.local في المشروع.',
    adminCredentialsIncorrect: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    adminSessionExpired: 'انتهت صلاحية جلستك. يرجى تسجيل الدخول مجددًا.',
    adminTooMany: 'محاولات تسجيل الدخول كثيرة. يرجى المحاولة لاحقًا.',
    adminInvalidResponse: 'أعاد الخادم استجابة غير صالحة.',
    adminInvalidMessageList: 'أعاد الخادم قائمة رسائل غير صالحة.',
    adminLoadError: 'تعذر تحميل الرسائل.', adminLoginError: 'تعذر تسجيل الدخول.',
    adminSignInResponseError: 'أعاد الخادم استجابة تسجيل دخول غير صالحة.',
    adminLogoutNotConfirmed: 'لم يؤكد الخادم تسجيل الخروج. تم إنهاء الجلسة المحلية.',
    adminLogoutUnavailable: 'تعذر الاتصال بالخادم لإلغاء الجلسة. تم إنهاء الجلسة المحلية.',
    chatInviteTitle: 'دردشة خاصة للفريق',
    chatInviteOpen: 'فتح دردشة الفريق',
    chatInviteDescription: 'أنشئ دعوة تستخدم مرة واحدة لعضو فريق أو فرد من العائلة أو صديق. شارك الرابط بشكل خاص؛ تنتهي صلاحيته خلال 24 ساعة.',
    chatInviteeName: 'اسم المدعو',
    chatInviteCreate: 'إنشاء دعوة',
    chatInviteCreating: 'جارٍ الإنشاء…',
    chatInviteCopy: 'نسخ الرابط',
    chatInviteCreated: 'تم إنشاء رابط الدعوة. شاركه بشكل خاص مع هذا الشخص.',
    chatInviteError: 'تعذر إنشاء الدعوة. يرجى المحاولة مرة أخرى.',
    chatInviteCopied: 'تم نسخ رابط الدعوة.',
    chatInviteCopyError: 'تعذر نسخ الرابط. حدده وانسخه يدويًا.',
    adminDeleteMessage: 'حذف الرسالة',
    adminDeleteConfirm: 'هل تريد حذف هذه الرسالة نهائيًا؟ لا يمكن التراجع عن ذلك.',
    adminDeleteNotFound: 'لم يتم العثور على الرسالة. حدّث القائمة.',
    adminDeleteError: 'تعذر حذف الرسالة. يرجى المحاولة مرة أخرى.',
    adminDeleting: 'جارٍ الحذف…',
    profilePhotoTitle: 'الصورة الشخصية المهنية',
    profilePhotoDescription: 'اختر صورة أو التقط صورة بالكاميرا. ستظهر في ملفك العام.',
    profilePhotoChoose: 'اختيار صورة', profilePhotoTake: 'التقاط صورة', profilePhotoCapture: 'التقاط الآن',
    profilePhotoCancelCamera: 'إلغاء الكاميرا', profilePhotoUpload: 'حفظ الصورة', profilePhotoUploading: 'جارٍ حفظ الصورة…',
    profilePhotoAlt: 'معاينة الصورة الشخصية', profilePhotoSaved: 'تم حفظ الصورة الشخصية بنجاح.',
    profilePhotoTooLarge: 'الصورة كبيرة جدًا. اختر صورة أصغر (الحد الأقصى بعد الضغط 2 ميغابايت).',
    profilePhotoInvalid: 'اختر ملف صورة صالحًا، مثل JPEG أو PNG أو WebP.',
    profilePhotoReadFailed: 'تعذرت قراءة الصورة المحددة. جرّب صورة أخرى.',
    profilePhotoUploadFailed: 'تعذر حفظ الصورة الشخصية. تحقق من MongoDB ثم حاول مجددًا.',
    profilePhotoRateLimited: 'عدد مرات رفع الصور كبير. يرجى المحاولة لاحقًا.',
    profileCameraUnsupported: 'الكاميرا غير متاحة في هذا المتصفح.',
    profileCameraDenied: 'تم رفض إذن الكاميرا. اسمح بالوصول إلى الكاميرا ثم حاول مجددًا.',
    profileCameraFailed: 'تعذر تشغيل الكاميرا. تحقق من توصيلها وأنها غير مستخدمة.',
  },
  fr: {
    navigationLabel: 'Navigation principale', menuOpen: 'Ouvrir le menu de navigation', menuClose: 'Fermer le menu de navigation',
    themeLight: 'Passer au thème clair', themeDark: 'Passer au thème sombre', themeToggle: 'Changer de thème',
    heroHello: '👋 Bonjour, je suis', heroRole: 'Développeur full-stack · Designer web · Informatique',
    heroDescription: 'Je crée des applications web modernes, adaptatives et conviviales, en transformant les idées en produits numériques fonctionnels et soignés.',
    heroLocation: 'Kigali, Rwanda', hireMe: '💼 Engagez-moi', heroChat: '💬 Discuter avec l’IA', hearName: '🔊 Écouter mon nom', buildingIdeas: 'Construire de meilleures idées',
    portraitAlt: 'Portrait d’Abdu Salim MR Push', collaborationAlt: 'Développeurs en collaboration', codeAlt: 'Code sur un écran d’ordinateur',
    aboutEyebrow: 'QUELQUES MOTS SUR MOI', aboutTitle: 'À propos de moi',
    aboutParagraphs: [
      'Je suis Abdu Salim MR Push, développeur full-stack et designer web passionné basé à Kigali, au Rwanda. Je crée des sites et applications web modernes et adaptatifs avec HTML, CSS, JavaScript, React, Node.js et MongoDB.',
      "J'aime transformer des idées en produits numériques fonctionnels, découvrir de nouvelles technologies et résoudre des problèmes techniques. J'ai également de l'expérience dans l'enseignement de l'anglais et la communication.",
      'Ma mission : un meilleur code, de meilleures idées et un avenir plus lumineux. Je prépare actuellement des cours et des projets concrets pour aider chacun à apprendre Visual Studio Code et le développement web moderne.',
    ],
    detailLabels: ['Nom', 'Lieu', 'Métier', 'E-mail', 'Téléphone', 'Freelance'],
    fullStackDeveloper: 'Développeur full-stack', available: 'Disponible',
    servicesEyebrow: 'COMMENT JE PEUX VOUS AIDER', servicesTitle: 'Services',
    serviceItems: [
      ['Développement web', 'Sites et applications web modernes et adaptatifs avec HTML, CSS, JavaScript, React et Node.js.'],
      ['Design web', "Des interfaces claires et conviviales, axées sur l'expérience utilisateur, l'accessibilité et une esthétique moderne."],
      ['Solutions full-stack', 'Des applications complètes avec API REST, bases de données MongoDB et authentification sécurisée.'],
      ['Enseignement de l’anglais', 'Formation professionnelle à la communication en anglais pour étudiants et professionnels.'],
    ],
    technologyEyebrow: 'MA BOÎTE À OUTILS', technologyTitle: 'Outils et technologies utilisés',
    learningResource: '📚 Ressource pédagogique', nodeNotes: 'Notes complètes sur Node.js', learningImageAlt: 'Éditeur de code à l’écran',
    nodeDescription: 'Un guide complet sur les bases de Node.js, les modules, Express, les API REST, MongoDB et la création d’applications full-stack. Idéal pour les débutants et les développeurs intermédiaires.',
    galleryEyebrow: 'MOMENTS ET ÉTAPES MARQUANTES', galleryTitle: 'Galerie professionnelle',
    galleryItems: [
      ['Amalitech — Kigali, Rwanda', 'Nos valeurs : collaboration, excellence, diversité, intégrité et passion.'],
      ['DevFest 2025 — IA et cloud', 'Google Developer Groups. Des solutions IA et cloud sécurisées et évolutives.'],
      ['30 ans de service au Rwanda', 'Célébrons trois décennies d’impact et de développement communautaire au Rwanda.'],
      ['Applications et réseaux sociaux', 'Découverte des applications et outils numériques qui nous rapprochent et nous inspirent.'],
      ['Apprendre Visual Studio Code', 'Édition de code, débogage, extensions, Git et projets concrets.'],
      ['Équipe Amalitech', 'La collaboration et l’excellence en action.'],
      ['Profil professionnel', 'Développeur full-stack, développeur web et apprenant à vie.'],
      ['Communauté DevFest', 'Apprendre, construire et progresser ensemble.'],
      ['Langages de programmation', 'JavaScript, Python, C, Java, PHP, TypeScript et bien d’autres.'],
      ['Outils et langages de développement', 'Une collection colorée de langages, de frameworks et d’outils de développement.'],
      ['Les valeurs d’Amalitech', 'Une visite célébrant la collaboration, l’excellence, la diversité, l’intégrité et la passion.'],
      ['Profil de la communauté des développeurs', 'Un profil qui met en avant la communauté, l’apprentissage et le développement full-stack.'],
      ['Outils de développement logiciel', 'Un aperçu visuel de logiciels, de plateformes et d’outils créatifs pour développeurs.'],
      ['Diplôme en développement logiciel', 'Célébration d’une étape commune en développement logiciel avec des collègues.'],
      ['Communauté DevFest 2025', 'Une photo de groupe célébrant l’apprentissage et la communauté des développeurs à DevFest 2025.'],
      ['IA et cloud à DevFest', 'Un moment d’un événement consacré aux technologies IA et cloud.'],
      ['Développeur au travail', 'Concentration sur un ordinateur portable lors de la création de logiciels.'],
      ['Collègues d’Amalitech', 'Une photo d’équipe célébrant la collaboration et l’apprentissage partagé.'],
    ],
    skillsEyebrow: 'MES COMPÉTENCES', skillsTitle: 'Compétences techniques',
    skillItems: [
      ['Frontend', 'HTML5, CSS3, JavaScript (ES6+), React, design adaptatif'],
      ['Backend', 'Node.js, Express.js, API REST'],
      ['Base de données', 'MongoDB, Mongoose'],
      ['Outils', 'Git, GitHub, VS Code, Figma, Tailwind CSS, Next.js'],
    ],
    projectsEyebrow: 'PROJETS SÉLECTIONNÉS', projectsTitle: 'Projets',
    projectItems: [
      ['Application web Next.js', 'EN LIGNE', 'Application Next.js moderne, adaptative et optimisée.'],
      ['Application web adaptative', 'EN LIGNE', 'Application web entièrement adaptative avec une interface moderne et des composants interactifs.'],
      ['Dépôts GitHub', 'OPEN SOURCE', 'Découvrez des projets open source, des exemples de code et des applications full-stack.'],
      ['Assistant de chat IA', 'EN LIGNE', 'Assistant conversationnel IA pour les questions, l’aide au code et la découverte.'],
      ['Album de remise des diplômes — cohortes 3 et 4', 'ALBUM PHOTO', 'Consultez sur Google Photos l’album partagé de remise des diplômes d’Alight Coding pour les cohortes 3 et 4.'],
      ['Exercice de commentaires de code', 'EN LIGNE', 'Entraînez-vous à lire et commenter du code avec un exercice interactif d’école de programmation.'],
      ['Démo de calculatrice avec accès', 'EN LIGNE', 'Une expérience de calculatrice interactive précédée d’un écran de connexion par nom d’utilisateur et mot de passe.'],
      ['Portfolio de Faycel Mohamed Ahmed', 'EN LIGNE', 'Portfolio de Faycel Mohamed Ahmed, ingénieur full-stack et architecte logiciel.'],
      ['QR.ELAF — Générateur de QR codes', 'EN LIGNE', 'Créez, prévisualisez, partagez et imprimez des QR codes pour du texte ou des liens web.'],
    ],
    communicationEyebrow: 'COMMUNICATION', languagesTitle: 'Langues',
    languageNames: ['Anglais', 'Arabe (العربية)', 'Français'],
    languageLevels: ['Courant', 'Professionnel', 'Intermédiaire'],
    footerRights: 'Tous droits réservés.', backToTop: 'Retour en haut', vercelLabel: 'Projet Vercel',
    netlifyLabel: 'Projet Netlify', chatLabel: 'Discuter avec l’IA', emailLabel: 'E-mail', dashboardLabel: 'Tableau de bord admin',
    adminArea: 'ESPACE PRIVÉ', adminTitle: 'Tableau de bord',
    adminLoginIntro: 'Connectez-vous pour consulter les messages envoyés depuis le formulaire de contact.',
    adminUsername: 'Nom d’utilisateur', adminPassword: 'Mot de passe', adminShowPassword: 'Afficher le mot de passe',
    adminHidePassword: 'Masquer le mot de passe', adminSigningIn: 'Connexion…', adminSignIn: 'Se connecter',
    adminMessagesTitle: 'Messages de contact', adminMessagesIntro: 'Messages enregistrés depuis le formulaire de contact.',
    adminRefresh: '↻ Actualiser', adminRefreshing: 'Actualisation…', adminSignOut: 'Se déconnecter',
    adminRecent: 'Messages récents', adminLatest: 'Affichage des 100 derniers', adminLoading: 'Chargement des messages…',
    adminEmpty: 'Aucun message pour le moment.', adminBack: '← Retour au portfolio',
    adminChatHistory: 'Historique du chat d’équipe', adminChatHistoryIntro: 'Les 100 derniers messages privés et réactions des membres.',
    adminChatHistoryLoading: 'Chargement de l’historique…', adminChatHistoryEmpty: 'Aucun message dans le chat d’équipe.',
    adminChatHistoryError: 'Impossible de charger l’historique du chat.', adminInvalidChatHistory: 'Le serveur a renvoyé un historique de chat invalide.',
    adminChatImage: 'Pièce jointe image', adminChatNoReactions: 'Aucune réaction',
    adminBackendUnavailable: 'Le serveur est indisponible.',
    adminNotConfigured: 'La connexion admin n’est pas configurée. Définissez ADMIN_USERNAME et ADMIN_PASSWORD dans le fichier .env.local du projet.',
    adminCredentialsIncorrect: 'Nom d’utilisateur ou mot de passe incorrect.',
    adminSessionExpired: 'Votre session a expiré. Veuillez vous reconnecter.',
    adminTooMany: 'Trop de tentatives de connexion. Veuillez réessayer plus tard.',
    adminInvalidResponse: 'Le serveur a renvoyé une réponse invalide.',
    adminInvalidMessageList: 'Le serveur a renvoyé une liste de messages invalide.',
    adminLoadError: 'Impossible de charger les messages.', adminLoginError: 'Échec de la connexion.',
    adminSignInResponseError: 'Le serveur a renvoyé une réponse de connexion invalide.',
    adminLogoutNotConfirmed: 'Le serveur n’a pas confirmé la déconnexion. La session locale a été effacée.',
    adminLogoutUnavailable: 'Impossible de contacter le serveur pour révoquer la session. La session locale a été effacée.',
    chatInviteTitle: 'Discussion privée de l’équipe',
    chatInviteOpen: 'Ouvrir la discussion',
    chatInviteDescription: 'Créez une invitation à usage unique pour un membre de l’équipe, un proche ou un ami. Partagez le lien en privé ; il expire dans 24 heures.',
    chatInviteeName: 'Nom de la personne invitée',
    chatInviteCreate: 'Créer une invitation',
    chatInviteCreating: 'Création…',
    chatInviteCopy: 'Copier le lien',
    chatInviteCreated: 'Lien créé. Partagez-le en privé avec cette personne.',
    chatInviteError: 'Impossible de créer l’invitation. Veuillez réessayer.',
    chatInviteCopied: 'Lien d’invitation copié.',
    chatInviteCopyError: 'Impossible de copier le lien. Sélectionnez-le et copiez-le manuellement.',
    adminDeleteMessage: 'Supprimer le message',
    adminDeleteConfirm: 'Supprimer définitivement ce message ? Cette action est irréversible.',
    adminDeleteNotFound: 'Ce message est introuvable. Actualisez la liste.',
    adminDeleteError: 'Impossible de supprimer le message. Veuillez réessayer.',
    adminDeleting: 'Suppression…',
    profilePhotoTitle: 'Photo de profil professionnelle',
    profilePhotoDescription: 'Choisissez une image ou prenez une photo. Elle apparaîtra sur votre portfolio public.',
    profilePhotoChoose: 'Choisir une photo', profilePhotoTake: 'Prendre une photo', profilePhotoCapture: 'Capturer la photo',
    profilePhotoCancelCamera: 'Fermer la caméra', profilePhotoUpload: 'Enregistrer la photo', profilePhotoUploading: 'Enregistrement…',
    profilePhotoAlt: 'Aperçu de la photo de profil', profilePhotoSaved: 'Photo de profil enregistrée.',
    profilePhotoTooLarge: 'La photo est trop volumineuse. Choisissez une image plus petite (2 Mo maximum après compression).',
    profilePhotoInvalid: 'Choisissez un fichier image valide, par exemple JPEG, PNG ou WebP.',
    profilePhotoReadFailed: 'Impossible d’ouvrir l’image sélectionnée. Essayez-en une autre.',
    profilePhotoUploadFailed: 'Impossible d’enregistrer la photo. Vérifiez MongoDB et réessayez.',
    profilePhotoRateLimited: 'Trop de téléversements. Veuillez réessayer plus tard.',
    profileCameraUnsupported: 'La caméra n’est pas disponible dans ce navigateur.',
    profileCameraDenied: 'L’autorisation de la caméra a été refusée. Autorisez son accès et réessayez.',
    profileCameraFailed: 'Impossible de démarrer la caméra. Vérifiez qu’elle est connectée et inutilisée.',
  },
}

const services = [
  {
    icon: '💻',
    title: 'Web Development',
    description:
      'Modern, responsive websites and web apps built with HTML, CSS, JavaScript, React, and Node.js.',
  },
  {
    icon: '🎨',
    title: 'Web Design',
    description:
      'Clean, user-friendly UI/UX designs focused on usability, accessibility, and modern aesthetics.',
  },
  {
    icon: '⚙️',
    title: 'Full-Stack Solutions',
    description:
      'End-to-end applications with REST APIs, MongoDB databases, and secure authentication.',
  },
  {
    icon: '🗣️',
    title: 'English Teaching',
    description:
      'Professional English communication and language training for students and professionals.',
  },
]

const technologies = [
  ['ChatGPT', '🤖'],
  ['GitHub', '🐙'],
  ['VS Code', '💙'],
  ['Notion', '📝'],
  ['Lovable', '💜'],
  ['Figma', '🎨'],
  ['Slack', '💬'],
  ['Framer', '🖼️'],
  ['Vercel', '▲'],
  ['Zapier', '⚡'],
  ['Cloudflare', '☁️'],
  ['Cursor', '⌖'],
  ['Supabase', '⚡'],
  ['MongoDB', '🍃'],
  ['Apple', ''],
  ['Windsurf', '🌊'],
  ['Python', '🐍'],
]

const gallery = [
  {
    title: 'Amalitech — Kigali, Rwanda',
    description: 'Our values: collaboration, excellence, diversity, integrity, and passion.',
    image: '/images/collaboration.jpg',
  },
  {
    title: 'DevFest 2025 — AI and Cloud',
    description: 'Google Developer Groups. Secure and scalable AI and cloud solutions.',
    image: '/images/developer-event.jpg',
  },
  {
    title: '30 Years of Service in Rwanda',
    description: 'Celebrating three decades of impact and community building in Rwanda.',
    image: '/images/team-meeting.jpg',
  },
  {
    title: 'Apps & Social Media',
    description: 'Exploring the apps and digital tools that connect and inspire us.',
    image: '/images/retro-apps.jpg',
  },
  {
    title: 'Learn Visual Studio Code',
    description: 'Code editing, debugging, extensions, Git, and real projects.',
    image: '/images/vscode-learning.jpg',
  },
  {
    title: 'Amalitech Team',
    description: 'Collaboration and excellence in action.',
    image: '/images/amalitech-team.jpg',
  },
  {
    title: 'Professional Profile',
    description: 'Full-stack developer, web developer, and lifelong learner.',
    image: portrait,
  },
  {
    title: 'DevFest Community',
    description: 'Together we learn, build, and grow.',
    image: '/images/devfest-community.jpg',
  },
  {
    title: 'Programming Languages',
    description: 'JavaScript, Python, C, Java, PHP, TypeScript, and more.',
    image: '/images/programming-languages.jpg',
  },
  {
    title: 'Developer Tools & Languages',
    description: 'A colorful collection of programming languages, frameworks, and developer tools.',
    image: '/images/programming-language-mugs.jpeg',
  },
  {
    title: 'Amalitech Values',
    description: 'A visit celebrating collaboration, excellence, diversity, integrity, and passion.',
    image: '/images/amalitech-values-photo.jpeg',
  },
  {
    title: 'Developer Community Profile',
    description: 'A profile highlighting community, learning, and full-stack development.',
    image: '/images/devfest-social-profile.jpeg',
  },
  {
    title: 'Tools for Building Software',
    description: 'A visual showcase of software, platforms, and creative developer tools.',
    image: '/images/developer-tools-showcase.jpeg',
  },
  {
    title: 'Software Development Graduation',
    description: 'Celebrating a shared software development milestone with teammates.',
    image: '/images/graduation-milestone.jpeg',
  },
  {
    title: 'DevFest 2025 Community',
    description: 'A group photo celebrating learning and the developer community at DevFest 2025.',
    image: '/images/devfest-community-group.jpeg',
  },
  {
    title: 'AI & Cloud at DevFest',
    description: 'A moment from an AI and cloud technology event.',
    image: '/images/devfest-ai-cloud.jpeg',
  },
  {
    title: 'Developer at Work',
    description: 'Focused work at a laptop while building software.',
    image: '/images/developer-at-work.jpeg',
  },
  {
    title: 'Amalitech Colleagues',
    description: 'A team photo celebrating collaboration and shared learning.',
    image: '/images/amalitech-colleagues.jpeg',
  },
]

const skills = [
  ['Frontend', 'HTML5, CSS3, JavaScript (ES6+), React, Responsive Design'],
  ['Backend', 'Node.js, Express.js, REST APIs'],
  ['Database', 'MongoDB, Mongoose'],
  ['Tools', 'Git, GitHub, VS Code, Figma, Tailwind CSS, Next.js'],
]

const projects = [
  {
    icon: '🚀',
    title: 'Next.js Web App',
    badge: 'LIVE',
    description: 'Modern Next.js application with responsive design and optimized performance.',
    url: 'https://nextjs-nine-fawn-87.vercel.app/',
    host: 'nextjs-nine-fawn-87.vercel.app',
  },
  {
    icon: '🌐',
    title: 'Responsive Web App',
    badge: 'LIVE',
    description: 'Fully responsive web application with modern UI and interactive components.',
    url: 'https://imaginative-hotteok-55cb4d.netlify.app/',
    host: 'imaginative-hotteok-55cb4d.netlify.app',
  },
  {
    icon: '📦',
    title: 'GitHub Repositories',
    badge: 'OPEN SOURCE',
    description: 'Explore open-source projects, code samples, and full-stack applications.',
    url: 'https://github.com/ABDUSALIMSUBAHIELBASHI?tab=repositories',
    host: 'github.com/ABDUSALIMSUBAHIELBASHI',
  },
  {
    icon: '🤖',
    title: 'AI Chat Assistant',
    badge: 'LIVE',
    description: 'An AI-powered chat assistant for questions, coding help, and exploration.',
    url: 'https://chatgpt.com/s/m_6abd16584a408191adb49bf6fc2cd240',
    host: 'chatgpt.com',
  },
  {
    icon: '🎓',
    title: 'Graduation Album — Cohorts 3 & 4',
    badge: 'PHOTO ALBUM',
    description: 'View the shared Alight Coding graduation album for cohorts 3 and 4 on Google Photos.',
    url: 'https://photos.app.goo.gl/m5CYDTSAydu9reV3A',
    host: 'photos.app.goo.gl',
  },
  {
    icon: '💬',
    title: 'Code Comment Practice',
    badge: 'LIVE',
    description: 'Practice reading and commenting on code with an interactive coding-school exercise.',
    url: 'https://gooodidae.netlify.app/',
    host: 'gooodidae.netlify.app',
  },
  {
    icon: '🧮',
    title: 'Calculator Entry Demo',
    badge: 'LIVE',
    description: 'An interactive calculator experience behind a username and password entry screen.',
    url: 'https://teal-kleicha-1dd405.netlify.app/',
    host: 'teal-kleicha-1dd405.netlify.app',
  },
  {
    icon: '👨‍💻',
    title: 'Faycel Mohamed Ahmed Portfolio',
    badge: 'LIVE',
    description: 'Portfolio for Faycel Mohamed Ahmed, a full-stack engineer and software architect.',
    url: 'https://faycel-mohamed-ahmed-elaf.netlify.app/',
    host: 'faycel-mohamed-ahmed-elaf.netlify.app',
  },
  {
    icon: '📱',
    title: 'QR.ELAF — QR Code Generator',
    badge: 'LIVE',
    description: 'Create, preview, share, and print QR codes for text or website links.',
    url: 'https://abdusalimsubahielbashi.github.io/QR-ELAF/',
    host: 'abdusalimsubahielbashi.github.io/QR-ELAF',
  },
]

const languages = [
  ['English', 'Fluent', '100%'],
  ['Arabic (العربية)', 'Professional', '78%'],
  ['French (Français)', 'Intermediate', '58%'],
]

const contactEmail = 'abdusalimmrpush@gmail.com'
const contactPhone = '+250 739 390 715'
const whatsAppPhone = contactPhone.replace(/\D/g, '')
const githubUrl = 'https://github.com/ABDUSALIMSUBAHIELBASHI'
const chatUrl = 'https://chatgpt.com/s/m_6abd16584a408191adb49bf6fc2cd240'

function App() {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = window.localStorage.getItem('portfolio-language')
    return Object.prototype.hasOwnProperty.call(translations, savedLanguage) ? savedLanguage : 'en'
  })
  const t = { ...translations[language], ...pageTranslations[language] }

  useEffect(() => {
    window.localStorage.setItem('portfolio-language', language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  if (window.location.pathname === '/admin') {
    return <AdminDashboard language={language} t={t} onLanguageChange={setLanguage} defaultPortrait={portrait} />
  }
  if (window.location.pathname === '/chat') {
    return <ChatPage language={language} onLanguageChange={setLanguage} whatsAppPhone={whatsAppPhone} />
  }
  return <Portfolio language={language} t={t} onLanguageChange={setLanguage} />
}

function Portfolio({ language, t, onLanguageChange }) {
  const [theme, setTheme] = useState(
    () => window.localStorage.getItem('portfolio-theme') || 'dark',
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)
  const [contactStatus, setContactStatus] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [profilePhoto, setProfilePhoto] = useState(apiUrl('/api/profile-photo'))
  useEffect(() => {
    window.localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    const updateScroll = () => setShowTop(window.scrollY > 500)
    window.addEventListener('scroll', updateScroll, { passive: true })
    updateScroll()
    return () => window.removeEventListener('scroll', updateScroll)
  }, [])

  const speakName = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(
      new SpeechSynthesisUtterance('Abdu Salim MR Push'),
    )
  }

  const sendMessage = async (event) => {
    event.preventDefault()
    const form = event.currentTarget

    setIsSending(true)
    setContactStatus(null)

    try {
      const response = await fetch(apiUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })

      if (!response.headers.get('content-type')?.includes('application/json')) {
        setContactStatus({ type: 'error', message: t.invalidResponse })
        return
      }

      const result = await response.json()

      if (!result || typeof result.message !== 'string' || typeof result.saved !== 'boolean') {
        setContactStatus({ type: 'error', message: t.invalidResponse })
        return
      }

      if (!response.ok) {
        const message = response.status === 429
          ? t.tooMany
          : response.status === 503
            ? t.databaseError
            : response.status === 502
              ? t.emailError
              : response.status === 400
                ? t.invalidFields
                : t.requestError
        setContactStatus({
          type: 'error',
          message,
        })
        return
      }

      if (!result.saved) {
        setContactStatus({ type: 'error', message: t.requestError })
        return
      }

      form.reset()
      setContactStatus({
        type: result.emailSent === false ? 'warning' : 'success',
        message: result.emailSent === false ? t.savedButEmailFailed : t.success,
      })
    } catch (error) {
      if (error instanceof SyntaxError) {
        setContactStatus({ type: 'error', message: t.invalidResponse })
      } else if (error instanceof TypeError) {
        setContactStatus({ type: 'error', message: t.backendUnavailable })
      } else {
        throw error
      }
    } finally {
      setIsSending(false)
    }
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={`app-shell ${theme}`} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="stars" aria-hidden="true" />
      <header className="site-header">
        <div className="container header-content">
          <a className="wordmark" href="#home" onClick={closeMenu}>
            Abdu <span>Salim</span> MR Push
            <span className="voice-dots" aria-hidden="true">••••</span>
          </a>
          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label={t.navigationLabel}>
            <a href="#home" onClick={closeMenu}>{t.navHome}</a>
            <a href="#about" onClick={closeMenu}>{t.navAbout}</a>
            <a href="#services" onClick={closeMenu}>{t.navServices}</a>
            <a href="#skills" onClick={closeMenu}>{t.navSkills}</a>
            <a href="#projects" onClick={closeMenu}>{t.navProjects}</a>
            <a href="#contact" onClick={closeMenu}>{t.navContact}</a>
          </nav>
          <div className="header-actions">
            <label className="language-control">
              <span className="sr-only">{t.language}</span>
              <select value={language} onChange={(event) => onLanguageChange(event.target.value)} aria-label={t.language}>
                <option value="en">English</option>
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <span className="availability"><i /> {t.availability}</span>
            <button
              className="icon-button theme-button"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              title={t.themeToggle}
            >
              {theme === 'dark' ? '🌙' : '☀️'}
            </button>
            <button
              className="icon-button menu-button"
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? t.menuClose : t.menuOpen}
              aria-expanded={menuOpen}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-shade" />
          <div className="container hero-content">
            <div className="hero-copy">
              <p className="eyebrow">{t.heroHello}</p>
              <h1>Abdu Salim <span>MR Push</span></h1>
              <p className="hero-role">{t.heroRole}</p>
              <p className="hero-description">{t.heroDescription}</p>
              <ul className="hero-contact">
                <li>📍 <span>{t.heroLocation}</span></li>
                <li>📧 <a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>
                <li>📱 <a href={`tel:${contactPhone.replace(/\s/g, '')}`}>{contactPhone}</a></li>
              </ul>
              <div className="hero-actions">
                <a className="button button-primary" href="#contact">{t.hireMe}</a>
                <a className="button button-secondary" href={chatUrl} target="_blank" rel="noreferrer">
                  {t.heroChat}
                </a>
                <button className="button button-quiet" type="button" onClick={speakName}>
                  {t.hearName}
                </button>
              </div>
            </div>
            <div className="hero-art">
              <div className="avatar-frame">
                <div className="avatar-inner">
                  <img src={profilePhoto} alt={t.portraitAlt} onError={() => setProfilePhoto(portrait)} />
                </div>
              </div>
              <div className="floating-badge"><span>✨</span> {t.buildingIdeas}</div>
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
            </div>
          </div>
        </section>

        <div className="container page-content">
          <section className="content-section" id="about">
            <SectionHeading eyebrow={t.aboutEyebrow} title={t.aboutTitle} />
            <div className="about-grid">
              <div className="about-photos">
                <img className="about-main-photo" src={profilePhoto} alt={t.portraitAlt} onError={() => setProfilePhoto(portrait)} />
                <img src="/images/collaboration.jpg" alt={t.collaborationAlt} />
                <img src="/images/code-editor.jpg" alt={t.codeAlt} />
              </div>
              <div className="about-copy">
                {t.aboutParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <div className="details-grid">
                  <InfoItem label={t.detailLabels[0]} value="Abdu Salim MR Push" />
                  <InfoItem label={t.detailLabels[1]} value={t.heroLocation} />
                  <InfoItem label={t.detailLabels[2]} value={t.fullStackDeveloper} />
                  <InfoItem label={t.detailLabels[3]} value={contactEmail} />
                  <InfoItem label={t.detailLabels[4]} value="+250 739 390 715" />
                  <InfoItem label={t.detailLabels[5]} value={t.available} />
                </div>
              </div>
            </div>
          </section>

          <section className="content-section" id="services">
            <SectionHeading eyebrow={t.servicesEyebrow} title={t.servicesTitle} />
            <div className="service-grid">
              {services.map((service, index) => (
                <article className="service-card panel" key={service.title}>
                  <div className="service-icon" aria-hidden="true">{service.icon}</div>
                  <h3>{t.serviceItems[index][0]}</h3>
                  <p>{t.serviceItems[index][1]}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="content-section" id="technology">
            <SectionHeading eyebrow={t.technologyEyebrow} title={t.technologyTitle} />
            <div className="tech-grid">
              {technologies.map(([name, icon]) => (
                <div className="tech-tile panel" key={name} title={name}>
                  <span aria-hidden="true">{icon}</span>
                  <small>{name}</small>
                </div>
              ))}
            </div>
            <article className="learning-card panel">
              <img src="/images/code-editor.jpg" alt={t.learningImageAlt} loading="lazy" />
              <div>
                <span className="card-kicker">{t.learningResource}</span>
                <h3>{t.nodeNotes}</h3>
                <p>{t.nodeDescription}</p>
                <div className="tag-list"><span>Node.js</span><span>Express</span><span>MongoDB</span></div>
              </div>
            </article>
          </section>

          <section className="content-section" id="gallery">
            <SectionHeading eyebrow={t.galleryEyebrow} title={t.galleryTitle} />
            <div className="gallery-grid">
              {gallery.map((item, index) => (
                <article className="gallery-card" key={item.title}>
                  <img src={item.image} alt={t.galleryItems[index][0]} loading="lazy" />
                  <div className="gallery-caption">
                    <h3>{t.galleryItems[index][0]}</h3>
                    <p>{t.galleryItems[index][1]}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="content-section" id="skills">
            <SectionHeading eyebrow={t.skillsEyebrow} title={t.skillsTitle} />
            <div className="skill-grid">
              {skills.map((_, index) => (
                <article className="skill-card panel" key={t.skillItems[index][0]}>
                  <span className="skill-mark" aria-hidden="true">✦</span>
                  <h3>{t.skillItems[index][0]}</h3>
                  <p>{t.skillItems[index][1]}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="content-section" id="projects">
            <SectionHeading eyebrow={t.projectsEyebrow} title={t.projectsTitle} />
            <div className="project-grid">
              {projects.map((project, index) => (
                <a className="project-card panel" href={project.url} key={project.title} target="_blank" rel="noreferrer">
                  <div className="project-icon" aria-hidden="true">{project.icon}</div>
                  <div className="project-heading">
                    <h3>{t.projectItems[index][0]}</h3>
                    <span>{t.projectItems[index][1]}</span>
                  </div>
                  <p>{t.projectItems[index][2]}</p>
                  <small>{project.host} <span aria-hidden="true">↗</span></small>
                </a>
              ))}
            </div>
          </section>

          <section className="content-section" id="languages">
            <SectionHeading eyebrow={t.communicationEyebrow} title={t.languagesTitle} />
            <div className="language-grid">
              {languages.map(([, , progress], index) => (
                <div className="language-card panel" key={t.languageNames[index]}>
                  <div><strong>{t.languageNames[index]}</strong><span>{t.languageLevels[index]}</span></div>
                  <div className="language-track"><span style={{ width: progress }} /></div>
                </div>
              ))}
            </div>
          </section>

          <section className="content-section contact-section" id="contact" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <SectionHeading eyebrow={t.contactEyebrow} title={t.contactTitle} />
            <div className="contact-grid">
              <div className="contact-list panel">
                <ContactItem icon="📍" label={t.location} value={t.heroLocation} />
                <ContactItem icon="📧" label={t.email} value={contactEmail} href={`mailto:${contactEmail}`} />
                <ContactItem icon="📱" label={t.phone} value={contactPhone} href={`tel:${contactPhone.replace(/\s/g, '')}`} />
                <ContactItem
                  icon="💬"
                  label={t.whatsapp}
                  value={t.whatsapp}
                  href={`https://wa.me/${whatsAppPhone}?text=${encodeURIComponent(t.whatsappMessage)}`}
                />
                <ContactItem icon="💼" label={t.availabilityLabel} value={t.availabilityValue} />
                <ContactItem icon="🐙" label="GitHub" value="ABDUSALIMSUBAHIELBASHI" href={githubUrl} />
                <ContactItem icon="🤖" label={t.aiAssistant} value={t.chatWithAi} href={chatUrl} />
              </div>
              <form className="contact-form panel" onSubmit={sendMessage}>
                <label>
                  {t.yourName}
                  <input name="name" type="text" autoComplete="name" placeholder={t.namePlaceholder} required />
                </label>
                <label>
                  {t.yourEmail}
                  <input name="email" type="email" autoComplete="email" placeholder={t.emailPlaceholder} required />
                </label>
                <label>
                  {t.message}
                  <textarea name="message" rows="5" placeholder={t.messagePlaceholder} required />
                </label>
                {contactStatus && (
                  <p className={`contact-status ${contactStatus.type}`} role="status" aria-live="polite">
                    {contactStatus.message}
                  </p>
                )}
                <div className="form-actions">
                  <button className="button button-primary" type="submit" disabled={isSending}>
                    {isSending ? t.sending : t.send}
                  </button>
                  <a
                    className="button button-secondary"
                    href="/Abdu_Salim_Subahi_Professional_CV_Updated.pdf"
                    download
                  >
                    {t.download}
                  </a>
                </div>
              </form>
            </div>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <a className="wordmark" href="#home">Abdu <span>Salim</span> MR Push</a>
          <p>© 2026 Abdu Salim MR Push. {t.footerRights}</p>
          <div className="footer-links">
            <a href={githubUrl} aria-label="GitHub" target="_blank" rel="noreferrer">🐙</a>
            <a href="https://nextjs-nine-fawn-87.vercel.app/" aria-label={t.vercelLabel} target="_blank" rel="noreferrer">🚀</a>
            <a href="https://imaginative-hotteok-55cb4d.netlify.app/" aria-label={t.netlifyLabel} target="_blank" rel="noreferrer">🌐</a>
            <a href={chatUrl} aria-label={t.chatLabel} target="_blank" rel="noreferrer">🤖</a>
            <a href={`mailto:${contactEmail}`} aria-label={t.emailLabel}>📧</a>
            <a href="/admin" aria-label={t.dashboardLabel}>🔒</a>
          </div>
        </div>
      </footer>

      {showTop && (
        <button className="back-to-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t.backToTop}>
          ↑
        </button>
      )}
      <a className="floating-chat" href={chatUrl} target="_blank" rel="noreferrer" aria-label={t.chatLabel}>🤖</a>
    </div>
  )
}

function SectionHeading({ eyebrow, title }) {
  return (
    <div className="section-heading">
      <p>{eyebrow}</p>
      <h2>{title}</h2>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div className="info-item">
      <strong>{label}</strong>
      <span>{value}</span>
    </div>
  )
}

function ContactItem({ icon, label, value, href }) {
  return (
    <div className="contact-item">
      <span className="contact-icon" aria-hidden="true">{icon}</span>
      <div>
        <strong>{label}</strong>
        {href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noreferrer' : undefined}>{value}</a> : <span>{value}</span>}
      </div>
    </div>
  )
}

export default App
