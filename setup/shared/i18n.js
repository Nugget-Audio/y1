/* =========================================================
   Innioasis Y1 — Bilingual i18n (English / Korean)
   ========================================================= */

export const I18N = {
  en: {
    "brand.name": "Nugget for Y1",
    "common.back": "Back",
    "common.next": "Continue",
    "common.skip": "Skip",
    "common.clear": "Remove",
    "common.recommended": "Recommended",
    "common.none": "None",
    "common.enabled": "On",
    "common.disabled": "Off",
    "common.cancel": "Cancel",
    "common.defaultImage": "Default image",

    // Setup page
    "setup.pageTitle": "Set Up Nugget for Y1",
    "setup.stepOf": "Step {current} of {total}",
    "setup.reviewStep": "Finish Setup",

    // Step 0: Flash with Innioasis Updater CE (hidden when ?from=y1)
    "s0.title": "Flash Nugget First",
    "s0.lead": "If you haven't flashed Nugget for Y1 yet, install it with Innioasis Updater CE first.",
    "s0.s1": "Open Innioasis Updater CE and select Nugget for Y1 (Type A).",
    "s0.s2": "Follow the flashing guide to install the firmware onto your Y1.",
    "s0.s3": "Turn on your Y1 and plug it into your computer, then continue below.",
    "s0.firmwareBtn": "Download Firmware",
    "s0.guideBtn": "Flashing Guide",
    "s0.alreadyFlashed": "Already flashed? Click Continue to set up your SD card.",

    // Step 1: Language
    "s1.title": "Choose Your Language",
    "s1.lead": "Select a language.",
    "s1.legend": "Language",
    "s1.en.title": "English",
    "s1.en.desc": "Use English on your device.",
    "s1.ko.title": "한국어",
    "s1.ko.desc": "기기에서 한국어를 사용합니다.",

    // Step: Device & Software
    "sSoft.title": "Device & Software",
    "sSoft.lead": "Choose your device and the software you want installed.",
    "sSoft.deviceLegend": "Device",
    "sSoft.softwareLegend": "Software to Install",
    "sSoft.softwareNote": "Nugget OS is always installed. Options for unselected apps will be hidden.",
    "sSoft.comingSoon": "Coming soon",

    // Step 2: Date & Time
    "s2.title": "Date & Time",
    "s2.lead": "Set the date and time.",
    "s2.mode.legend": "Clock Setting",
    "s2.auto.title": "Use current computer time",
    "s2.auto.desc": "Automatically match your computer's clock.",
    "s2.manual.title": "Set date & time manually",
    "s2.manual.desc": "Choose a custom date and time.",
    "s2.manualLabel": "Date & Time",
    "s2.clockLabel": "Device time",

    // Step 3: Wi-Fi
    "s3.title": "Connect to Wi-Fi",
    "s3.lead": "Optional. Enter a Wi-Fi network to connect automatically.",
    "s3.ssidLabel": "Network Name",
    "s3.ssidPlaceholder": "Wi-Fi name",
    "s3.passLabel": "Password",
    "s3.passPlaceholder": "Leave blank for an open network",
    "s3.showPass": "Show password",
    "s3.hidePass": "Hide password",
    "s3.securedLabel": "Password-protected network",

    // Step 4: Optimize
    "s4.title": "Optimize Your Device",
    "s4.lead": "Choose a power profile.",
    "s4.preset.legend": "Performance Profile",
    "s4.battery.title": "Battery Saver",
    "s4.battery.desc": "Maximum battery life with power-saving display and processor settings.",
    "s4.balanced.title": "Balanced",
    "s4.balanced.desc": "Great everyday battery life and smooth performance.",
    "s4.perf.title": "Performance",
    "s4.perf.desc": "Fastest response with full processor speed.",
    "s4.advSummary": "Advanced",
    "s4.advEnable": "Use custom settings",
    "s4.cpuMode": "Processor Mode",
    "s4.cpu0": "Power Save",
    "s4.cpu1": "Dynamic",
    "s4.cpu2": "Performance",
    "s4.dualCore": "Processor Cores",
    "s4.dc0": "Single Core",
    "s4.dc1": "Auto",
    "s4.dc2": "Dual Core",
    "s4.ecoMode": "Display Eco Mode",
    "s4.eco0": "Off",
    "s4.eco1": "Auto",
    "s4.eco2": "On",
    "s4.clamp": "Limit speed when screen is off",
    "s4.brightness": "Brightness",

    // Step 5: Boot Screen Image
    "s5.title": "Boot Screen Image",
    "s5.lead": "Optional. Shown when the device turns on.",
    "s5.dropTitle": "Choose an image or drag it here",
    "s5.dropHint": "PNG, JPG, or WebP",
    "s5.previewReady": "Custom boot image ready",

    // Step 6: Wallpaper
    "s6.title": "Wallpaper",
    "s6.lead": "Optional. Background image for Settings and MeUI.",
    "s6.dropTitle": "Choose an image or drag it here",
    "s6.dropHint": "PNG, JPG, or WebP",
    "s6.previewReady": "Custom wallpaper ready ({size})",

    // Step 7: Appearance
    "s7.title": "Appearance",
    "s7.lead": "Choose Light or Dark mode.",
    "s7.legend": "Theme",
    "s7.light.title": "Light",
    "s7.light.desc": "Bright and clear for daytime viewing.",
    "s7.dark.title": "Dark",
    "s7.dark.desc": "Easy on the eyes in low light.",

    // Step 8: USB Mode
    "s8.title": "USB Mode",
    "s8.lead": "Choose how the Y1 connects to your computer.",
    "s8.legend": "USB Connection",
    "s8.off.title": "Standard USB Drive",
    "s8.off.desc": "Drag and drop music files directly like a normal USB drive.",
    "s8.on.title": "iPod USB Mode",
    "s8.on.desc": "Sync with Apple Music, Finder, or iTunes.",

    // Step 9: Clickwheel
    "s9.title": "Clickwheel",
    "s9.lead": "Choose clickwheel scrolling mode.",
    "s9.legend": "Clickwheel Feel",
    "s9.off.title": "Standard",
    "s9.off.desc": "Classic clickwheel scrolling.",
    "s9.on.title": "Smooth",
    "s9.on.desc": "Smoother, finer scrolling through lists and menus.",

    // Step 10: Rockbox Theme
    "s10.title": "Rockbox Theme",
    "s10.lead": "Optional. Selecting a theme sets Classic 240p resolution.",
    "s10.galleryLegend": "Included Themes",
    "s10.browseLink": "Browse more themes on themes.rockbox.org",
    "s10.dropTitle": "Upload a theme .zip file or drag it here",
    "s10.dropHint": "Optional",
    "s10.badZip": "Please select a valid .zip file.",
    "s10.noRockboxWarn": "This zip doesn't contain a .rockbox folder, which is fine for some themes, but please make sure it's a Rockbox theme.",
    "s10.validZip": "Theme ready: {name} ({size}) — Classic 240p enabled",
    "s10.loadingTheme": "Loading theme…",
    "s10.autoApply": "Activate this theme automatically on first boot",

    // Step 11: Rockbox Preferences (relevant one-time setup options)
    "s11.title": "Rockbox Preferences",
    "s11.lead": "Optional. Change default Rockbox settings.",
    "s11.enableToggle": "Apply custom Rockbox preferences",
    "s11.backlight": "Backlight Timeout",
    "s11.bl.off": "Off",
    "s11.bl.always": "Always On",
    "s11.timeFormat": "Clock Format",
    "s11.tf.12": "12-Hour",
    "s11.tf.24": "24-Hour",
    "s11.volLimit": "Volume Limit (dB)",
    "s11.statusbar": "Status Bar",
    "s11.sb.top": "Top",
    "s11.sb.bottom": "Bottom",
    "s11.sb.off": "Off",
    "s11.keyclick": "Keyclick Sound",
    "s11.kc.off": "Off",
    "s11.kc.weak": "Soft",
    "s11.kc.moderate": "Medium",
    "s11.kc.strong": "Loud",
    "s11.dynColors": "Dynamic Colors",
    "s11.resolution": "Screen Resolution",
    "s11.res.normal": "Normal (480×360)",
    "s11.res.classic": "Classic (240p for iPod themes)",
    "s11.rawSummary": "Advanced (.cfg file or custom lines)",
    "s11.rawUpload": "Choose a .cfg file",
    "s11.rawLabel": "Custom settings",
    "s11.rawPlaceholder": "backlight timeout: 15\nstatusbar: top",

    // Step 12: Default Boot
    "s12.title": "Default Screen",
    "s12.lead": "Choose what opens on startup.",
    "s12.legend": "Start Into",
    "s12.rockbox.title": "Rockbox",
    "s12.rockbox.desc": "Full-featured music player with themes and equalizer.",
    "s12.meui.title": "MeUI",
    "s12.meui.desc": "Modern iPod-style interface.",
    "s12.configapp.title": "Settings",
    "s12.configapp.desc": "Open directly to system settings.",

    // Finish & Install
    "rev.title": "Ready to Install",
    "rev.lead": "Review your choices and copy them to your Y1.",
    "rev.sourceReady": "System files ready ({size})",
    "rev.sourceLocalBtn": "Select local rockbox_sdcard.zip",
    "rev.downloadReleaseBtn": "Download rockbox_sdcard.zip",
    "rev.fetchError": "Download rockbox_sdcard.zip below, then select it here.",
    "rev.shaMismatch": "Checksum mismatch — this file does not match the latest release. Please download a fresh copy.",
    "rev.writeDirectBtn": "Install to Nugget for Y1",
    "rev.downloadBtn": "Download Setup File",
    "rev.fsaNote": "Click \"Install to Nugget for Y1\" and choose your Y1 drive when prompted.",
    "rev.noFsaNote": "Download the setup file and drag it onto your Nugget for Y1 drive. No need to unzip it.",
    "rev.statusChecking": "Checking latest release…",
    "rev.statusFetching": "Downloading system files… {pct}% ({loaded} / {total})",
    "rev.statusFetchingUnknown": "Downloading system files… {loaded}",
    "rev.statusVerifying": "Verifying file integrity…",
    "rev.statusPackaging": "Preparing setup package…",
    "rev.statusPicking": "Select your Nugget for Y1 drive…",
    "rev.statusWriting": "Copying to your Nugget for Y1… Please keep it plugged in.",
    "rev.statusFlushing": "Finishing up… Almost done.",
    "rev.statusDoneDirect": "Setup files copied to your Nugget for Y1 ({size}).",
    "rev.statusDoneDownload": "Download complete ({size}). Drag drag_to_device.zip onto your Nugget for Y1 drive (no need to unzip).",
    "rev.statusCancelled": "Cancelled. You can try again or download the setup file instead.",
    "rev.statusError": "Something went wrong: {msg}",

    // Drive verification dialog
    "dlg.title": "Check Your Drive",
    "dlg.body": "This doesn't look like your Nugget for Y1 drive. Are you sure you selected the Y1?",
    "dlg.confirm": "Yes, Continue",

    // Safely Eject section
    "eject.title": "Safely Eject Your Nugget for Y1",
    "eject.lead": "Once ejected and unplugged, your Y1 will automatically finish setup and restart.",
    "eject.win.title": "Windows",
    "eject.win.body": "Click the Safely Remove Hardware icon in the taskbar, select your Y1, and unplug once it says Safe to Remove.",
    "eject.mac.title": "macOS",
    "eject.mac.body": "In Finder, click the Eject button next to your Y1 in the sidebar before unplugging.",
    "eject.linux.title": "Linux",
    "eject.linux.body": "Click Eject in your file manager before unplugging the USB cable.",

    // Update Mode page
    "upd.pageTitle": "Update Nugget for Y1",
    "upd.title": "Update Nugget for Y1",
    "upd.lead": "Install the latest system files. Your music, themes, and settings stay intact.",
    "upd.syncClock": "Sync device clock to computer time",
    "upd.fullSetupLink": "Want to change all settings? Open First-Time Setup",
    "upd.writeDirectBtn": "Update Nugget for Y1",
    "upd.softwareLegend": "Device & Software",
    "upd.softwareNote": "Nugget OS is always updated. Pick which apps to include:",
    "upd.downloadBtn": "Download Update File",
  },

  ko: {
    "brand.name": "Nugget for Y1",
    "common.back": "이전",
    "common.next": "계속",
    "common.skip": "건너뛰기",
    "common.clear": "제거",
    "common.recommended": "추천",
    "common.none": "없음",
    "common.enabled": "켜짐",
    "common.disabled": "꺼짐",
    "common.cancel": "취소",
    "common.defaultImage": "기본 이미지",

    // Setup page
    "setup.pageTitle": "Nugget for Y1 설정",
    "setup.stepOf": "{total}단계 중 {current}단계",
    "setup.reviewStep": "설정 완료",

    // Step 0: Flash with Innioasis Updater CE (hidden when ?from=y1)
    "s0.title": "먼저 Nugget 플래시하기",
    "s0.lead": "아직 Nugget for Y1을 플래시하지 않았다면 Innioasis Updater CE로 먼저 설치하세요.",
    "s0.s1": "Innioasis Updater CE에서 Nugget for Y1 (Type A)을 선택하세요.",
    "s0.s2": "플래시 가이드에 따라 Y1에 펌웨어를 설치하세요.",
    "s0.s3": "설치가 끝나면 Y1 전원을 켜고 컴퓨터에 연결한 뒤 아래에서 계속하세요.",
    "s0.firmwareBtn": "펌웨어 다운로드",
    "s0.guideBtn": "플래시 가이드",
    "s0.alreadyFlashed": "이미 플래시했나요? 계속을 눌러 SD 카드 설정을 진행하세요.",

    // Step 1: Language
    "s1.title": "언어 선택",
    "s1.lead": "언어를 선택하세요.",
    "s1.legend": "언어",
    "s1.en.title": "English",
    "s1.en.desc": "기기에서 영어를 사용합니다.",
    "s1.ko.title": "한국어",
    "s1.ko.desc": "기기에서 한국어를 사용합니다.",

    // Step: Device & Software
    "sSoft.title": "기기 및 소프트웨어",
    "sSoft.lead": "기기와 설치할 소프트웨어를 선택하세요.",
    "sSoft.deviceLegend": "기기",
    "sSoft.softwareLegend": "설치할 소프트웨어",
    "sSoft.softwareNote": "Nugget OS는 항상 설치됩니다. 선택하지 않은 앱의 설정은 자동으로 숨겨집니다.",
    "sSoft.comingSoon": "준비 중",

    // Step 2: Date & Time
    "s2.title": "날짜 및 시간",
    "s2.lead": "날짜와 시간을 설정하세요.",
    "s2.mode.legend": "시간 설정",
    "s2.auto.title": "현재 컴퓨터 시간 사용",
    "s2.auto.desc": "컴퓨터 시계에 자동으로 맞춥니다.",
    "s2.manual.title": "직접 설정",
    "s2.manual.desc": "원하는 날짜와 시간을 선택합니다.",
    "s2.manualLabel": "날짜 및 시간",
    "s2.clockLabel": "기기 시간",

    // Step 3: Wi-Fi
    "s3.title": "Wi-Fi 연결",
    "s3.lead": "선택 사항. 자동으로 연결할 Wi-Fi를 입력하세요.",
    "s3.ssidLabel": "네트워크 이름",
    "s3.ssidPlaceholder": "Wi-Fi 이름",
    "s3.passLabel": "비밀번호",
    "s3.passPlaceholder": "비밀번호가 없다면 비워 두세요",
    "s3.showPass": "비밀번호 보기",
    "s3.hidePass": "비밀번호 숨기기",
    "s3.securedLabel": "비밀번호로 보호된 네트워크",

    // Step 4: Optimize
    "s4.title": "기기 최적화",
    "s4.lead": "전원 프로필을 선택하세요.",
    "s4.preset.legend": "성능 프로필",
    "s4.battery.title": "배터리 절약",
    "s4.battery.desc": "화면과 프로세서 절전 설정으로 배터리를 가장 오래 사용합니다.",
    "s4.balanced.title": "균형",
    "s4.balanced.desc": "일상적인 사용에 알맞은 배터리 시간과 부드러운 성능입니다.",
    "s4.perf.title": "고성능",
    "s4.perf.desc": "최대 속도로 가장 빠르게 반응합니다.",
    "s4.advSummary": "고급 설정",
    "s4.advEnable": "사용자 지정 설정 사용",
    "s4.cpuMode": "프로세서 모드",
    "s4.cpu0": "절전",
    "s4.cpu1": "자동 조절",
    "s4.cpu2": "고성능",
    "s4.dualCore": "프로세서 코어",
    "s4.dc0": "싱글 코어",
    "s4.dc1": "자동",
    "s4.dc2": "듀얼 코어",
    "s4.ecoMode": "화면 절전 모드",
    "s4.eco0": "끄기",
    "s4.eco1": "자동",
    "s4.eco2": "켜기",
    "s4.clamp": "화면 꺼짐 시 속도 제한",
    "s4.brightness": "밝기",

    // Step 5: Boot Screen Image
    "s5.title": "부팅 화면 이미지",
    "s5.lead": "선택 사항. 전원을 켤 때 표시됩니다.",
    "s5.dropTitle": "이미지를 선택하거나 여기에 끌어다 놓으세요",
    "s5.dropHint": "PNG, JPG, WebP",
    "s5.previewReady": "부팅 이미지가 준비되었습니다",

    // Step 6: Wallpaper
    "s6.title": "배경화면",
    "s6.lead": "선택 사항. 설정 및 MeUI 배경화면입니다.",
    "s6.dropTitle": "이미지를 선택하거나 여기에 끌어다 놓으세요",
    "s6.dropHint": "PNG, JPG, WebP",
    "s6.previewReady": "배경화면이 준비되었습니다 ({size})",

    // Step 7: Appearance
    "s7.title": "화면 모드",
    "s7.lead": "라이트 또는 다크 모드를 선택하세요.",
    "s7.legend": "테마",
    "s7.light.title": "라이트",
    "s7.light.desc": "낮에도 선명하고 밝은 화면입니다.",
    "s7.dark.title": "다크",
    "s7.dark.desc": "어두운 환경에서도 눈이 편안합니다.",

    // Step 8: USB Mode
    "s8.title": "USB 모드",
    "s8.lead": "컴퓨터에 연결할 때의 USB 모드를 선택하세요.",
    "s8.legend": "USB 연결",
    "s8.off.title": "표준 USB 드라이브",
    "s8.off.desc": "일반 USB처럼 음악 파일을 끌어다 놓습니다.",
    "s8.on.title": "iPod USB 모드",
    "s8.on.desc": "Apple Music, Finder, iTunes와 동기화합니다.",

    // Step 9: Clickwheel
    "s9.title": "클릭휠",
    "s9.lead": "클릭휠 스크롤 방식을 선택하세요.",
    "s9.legend": "클릭휠 느낌",
    "s9.off.title": "표준",
    "s9.off.desc": "기본 클릭휠 스크롤입니다.",
    "s9.on.title": "부드럽게",
    "s9.on.desc": "목록과 메뉴를 더 섬세하고 부드럽게 스크롤합니다.",

    // Step 10: Rockbox Theme
    "s10.title": "Rockbox 테마",
    "s10.lead": "선택 사항. 테마를 선택하면 Classic 240p 해상도로 설정됩니다.",
    "s10.galleryLegend": "기본 제공 테마",
    "s10.browseLink": "themes.rockbox.org에서 테마 더 보기",
    "s10.dropTitle": "테마 .zip 파일을 선택하거나 여기에 끌어다 놓으세요",
    "s10.dropHint": "선택 사항",
    "s10.badZip": "올바른 .zip 파일을 선택해 주세요.",
    "s10.noRockboxWarn": "이 파일에는 .rockbox 폴더가 보이지 않습니다. 일부 테마는 정상 작동하지만 Rockbox 테마 파일인지 확인해 주세요.",
    "s10.validZip": "테마 준비 완료: {name} ({size}) — Classic 240p 자동 설정",
    "s10.loadingTheme": "테마 불러오는 중…",
    "s10.autoApply": "첫 부팅 시 이 테마 바로 적용하기",

    // Step 11: Rockbox Preferences
    "s11.title": "Rockbox 환경설정",
    "s11.lead": "선택 사항. 기본 Rockbox 설정을 변경합니다.",
    "s11.enableToggle": "사용자 지정 Rockbox 설정 적용",
    "s11.backlight": "백라이트 꺼짐 시간",
    "s11.bl.off": "끄기",
    "s11.bl.always": "항상 켜짐",
    "s11.timeFormat": "시간 표시 형식",
    "s11.tf.12": "12시간제",
    "s11.tf.24": "24시간제",
    "s11.volLimit": "최대 음량 제한 (dB)",
    "s11.statusbar": "상태 표시줄",
    "s11.sb.top": "상단",
    "s11.sb.bottom": "하단",
    "s11.sb.off": "끄기",
    "s11.keyclick": "클릭 소리",
    "s11.kc.off": "끄기",
    "s11.kc.weak": "약하게",
    "s11.kc.moderate": "보통",
    "s11.kc.strong": "강하게",
    "s11.dynColors": "다이나믹 컬러",
    "s11.resolution": "화면 해상도",
    "s11.res.normal": "일반 (480×360)",
    "s11.res.classic": "클래식 (iPod 테마용 240p)",
    "s11.rawSummary": "고급 (.cfg 파일 또는 직접 입력)",
    "s11.rawUpload": ".cfg 파일 선택",
    "s11.rawLabel": "사용자 지정 설정",
    "s11.rawPlaceholder": "backlight timeout: 15\nstatusbar: top",

    // Step 12: Default Boot
    "s12.title": "기본 시작 화면",
    "s12.lead": "전원을 켤 때 열릴 화면을 선택하세요.",
    "s12.legend": "시작 화면",
    "s12.rockbox.title": "Rockbox",
    "s12.rockbox.desc": "테마와 이퀄라이저를 지원하는 뮤직 플레이어입니다.",
    "s12.meui.title": "MeUI",
    "s12.meui.desc": "현대적인 iPod 스타일 인터페이스입니다.",
    "s12.configapp.title": "설정",
    "s12.configapp.desc": "시스템 설정 화면으로 바로 시작합니다.",

    // Finish & Install
    "rev.title": "설치 준비 완료",
    "rev.lead": "설정을 확인하고 Y1에 복사하세요.",
    "rev.sourceReady": "시스템 파일 준비 완료 ({size})",
    "rev.sourceLocalBtn": "로컬 rockbox_sdcard.zip 선택",
    "rev.downloadReleaseBtn": "rockbox_sdcard.zip 다운로드",
    "rev.fetchError": "아래에서 rockbox_sdcard.zip을 내려받은 뒤 여기서 선택해 주세요.",
    "rev.shaMismatch": "체크섬 불일치 — 최신 릴리스 파일과 일치하지 않습니다. 새 파일을 다시 내려받아 주세요.",
    "rev.writeDirectBtn": "Nugget for Y1에 설치",
    "rev.downloadBtn": "설치 파일 다운로드",
    "rev.fsaNote": "\"Nugget for Y1에 설치\"를 누르고 창이 뜨면 Y1 드라이브를 선택하세요.",
    "rev.noFsaNote": "설치 파일을 내려받은 뒤 압축을 풀지 말고 Nugget for Y1 드라이브에 그대로 끌어다 놓으세요.",
    "rev.statusChecking": "최신 릴리스 확인 중…",
    "rev.statusFetching": "시스템 파일 다운로드 중… {pct}% ({loaded} / {total})",
    "rev.statusFetchingUnknown": "시스템 파일 다운로드 중… {loaded}",
    "rev.statusVerifying": "파일 무결성 확인 중…",
    "rev.statusPackaging": "설치 파일 준비 중…",
    "rev.statusPicking": "Nugget for Y1 드라이브를 선택하세요…",
    "rev.statusWriting": "Nugget for Y1에 복사 중… 케이블을 뽑지 마세요.",
    "rev.statusFlushing": "마무리 중… 잠시만 기다려 주세요.",
    "rev.statusDoneDirect": "Nugget for Y1에 복사가 완료되었습니다 ({size}).",
    "rev.statusDoneDownload": "다운로드가 완료되었습니다 ({size}). 압축을 풀지 말고 drag_to_device.zip을 Y1 드라이브에 끌어다 놓으세요.",
    "rev.statusCancelled": "취소되었습니다. 다시 시도하거나 설치 파일을 다운로드할 수 있습니다.",
    "rev.statusError": "문제가 발생했습니다: {msg}",

    // Drive verification dialog
    "dlg.title": "드라이브 확인",
    "dlg.body": "선택한 폴더가 Nugget for Y1 드라이브가 아닌 것 같습니다. Y1을 정확히 선택하셨나요?",
    "dlg.confirm": "예, 계속 진행",

    // Safely Eject section
    "eject.title": "Nugget for Y1 안전하게 꺼내기",
    "eject.lead": "안전하게 꺼내고 케이블을 분리하면 Y1이 자동으로 설정을 마치고 재시작됩니다.",
    "eject.win.title": "Windows",
    "eject.win.body": "작업 표시줄의 하드웨어 안전하게 제거 아이콘을 눌러 Y1을 꺼낸 뒤 케이블을 분리하세요.",
    "eject.mac.title": "macOS",
    "eject.mac.body": "Finder 사이드바에서 Y1 옆의 꺼내기 버튼을 누른 뒤 케이블을 분리하세요.",
    "eject.linux.title": "Linux",
    "eject.linux.body": "파일 관리자에서 꺼내기를 누른 뒤 USB 케이블을 분리하세요.",

    // Update Mode page
    "upd.pageTitle": "Nugget for Y1 업데이트",
    "upd.title": "Nugget for Y1 업데이트",
    "upd.lead": "최신 시스템 파일을 설치합니다. 음악, 테마, 설정은 유지됩니다.",
    "upd.syncClock": "컴퓨터 시간에 맞춰 기기 시계 동기화",
    "upd.fullSetupLink": "모든 설정을 다시 바꾸고 싶나요? 처음 설정 열기",
    "upd.writeDirectBtn": "Nugget for Y1 업데이트",
    "upd.softwareLegend": "기기 및 소프트웨어",
    "upd.softwareNote": "Nugget OS는 항상 업데이트됩니다. 포함할 앱을 선택하세요:",
    "upd.downloadBtn": "업데이트 파일 다운로드",
  },
};

let currentLang = "en";
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function t(key, vars = null) {
  const dict = I18N[currentLang] || I18N.en;
  let str = dict[key] ?? I18N.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setLang(lang, { persist = true } = {}) {
  const next = lang === "ko" ? "ko" : "en";
  currentLang = next;
  document.documentElement.lang = next;

  const titleKey = document.documentElement.dataset.titleKey;
  if (titleKey) {
    document.title = t(titleKey);
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (key) el.setAttribute("placeholder", t(key));
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.dataset.i18nAria;
    if (key) el.setAttribute("aria-label", t(key));
  });

  const langBtn = document.getElementById("langBtn");
  if (langBtn) {
    const labelSpan = langBtn.querySelector("span") || langBtn;
    labelSpan.textContent = next === "ko" ? "English" : "한국어";
    langBtn.lang = next === "ko" ? "en" : "ko";
    langBtn.setAttribute("aria-label", next === "ko" ? "Switch to English" : "한국어로 보기");
  }

  if (persist) {
    try {
      localStorage.setItem("lang", next);
    } catch {
      // Ignore storage errors
    }
  }

  listeners.forEach((fn) => fn(next));
}

export function initLang() {
  let saved = null;
  try {
    saved = localStorage.getItem("lang");
  } catch {
    // Ignore storage errors
  }
  const fallback = (navigator.language || "").toLowerCase().startsWith("ko") ? "ko" : "en";
  setLang(saved === "ko" || saved === "en" ? saved : fallback, { persist: false });

  const langBtn = document.getElementById("langBtn");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      setLang(currentLang === "ko" ? "en" : "ko");
    });
  }
}
