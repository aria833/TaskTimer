// ==========================================
// 日文版語系字典：ja.js
// ==========================================

export default {
  legacyHint: "以前のパスワードを入力してください。変換後はタスクと計測を平文でこのブラウザに保存します。キャンセルすると元のデータを保持します。",
  legacyTitle: "旧データの変換",
  retry: "再読み込み",
  discardDamaged: "未保存の計測を読み込めません。破棄しますか？保存済みのタスクには影響ありません。",
  limits: "形式とサイズを確認してください。タスクは 1,000 件、タイトルは 512 文字、メモは 10,000 文字までです。",
  unlockFailed: "パスワードが違うか、データが破損しています。",
  proceed: "続ける",
  passwordLabel: "パスワード",
  // SEO & Meta タグ
  seo: {
    index: {
      title: "TaskTimer | 学習と成長に寄り添うタイマー",
      description:
        "TaskTimerは、登録不要で使えるタスクタイマー・時間管理ツールです。学習や仕事、プロジェクト管理に活用でき、データはお使いのデバイスにローカル保存されます。ブラウザですぐに利用できます。",
      keywords: "TaskTimer, タスクタイマー, 時間管理, 学習ツール",
      ogTitle: "TaskTimer | 学習と成長に寄り添うタイマー",
      ogDescription:
        "登録不要ですぐに使えるタスクタイマー。タスクを細かく分けて時間を記録し、すべてのデータをお使いのデバイスに保存できます。",
      twitterDescription:
        "登録不要で使えるタスクタイマー・時間管理ツール。学習や仕事、プロジェクト管理に活用できます。",
    },

    privacy: {
      title: "プライバシーポリシー｜TaskTimer",
      ogTitle: "プライバシーポリシー｜TaskTimer",
    },
  },

  // Header & App Title
  appName: "TaskTimer",
  darkModeLabel: "ダークモード",

  //Nav
  focusMode: "集中モード",
  closeFocus: "集中モードを終了",
  ready: "準備完了",
  running: "集中中",
  paused: "一時停止中",
  dateLabel: "日付",
  welcome: "今日は何に取り組みますか？",
  hint: "タスク名を入力すると計測を開始できます。ステップは後から追加できます。",
  create: "作成して計測を開始",
  optional: "最初のステップ（任意）",
  defaultSub: "最初のステップ",
  languageLabel: "言語",
  settingsLabel: "言語と表示設定",
  mobileTimer: "計測",
  mobileTask: "タスク",
  mobileQA: "ヘルプ",
  mobileData: "データ",
  mobileManage: "管理",
  mobileAdd: "追加",
  missingTarget: "別のタブで元のタスクが削除されました。同じ名前の新しいタスクとして記録を保存しますか？",
  conflict: "別のタブでタスクが変更されました。更新された一覧を確認して再試行してください。",
  recovered: "前回の計測を一時停止の状態で復元しました。",
  editMain: "メインタスクを編集",
  deleteMain: "メインタスクを削除",
  navTimer: "タイマー",
  navTask: "タスク一覧",
  navQA: "よくある質問",
  navData: "システムデータ",

  // メインタスク・サブタスクを選択
  mainTask: "メインタスク",
  manageBtn: "管理",
  subTask: "サブタスク",
  addBtn: "追加",

  manageMainTaskModalTitle: "メインタスクを管理",
  addMainTaskTitle: "メインタスクを追加",
  mainTaskPlaceholder: "メインタスク名（例：JavaScriptを学ぶ）",
  currentMainTask: "現在のメインタスク一覧",
  closeBtn: "閉じる",
  modalSubtaskParentBtn: "メインタスクを追加してください",

  addSubTaskModalTitle: "サブタスクを追加",
  addNewSubTask: "サブタスクを作成",
  belongTo: "メインタスク",
  subTaskName: "サブタスク名",
  subTaskPlaceholder: "例：if文の練習",
  cancel: "キャンセル",
  dropdownSubtaskBtn: "先にサブタスクを追加してください",

  toastInitDBFailed: "他のタブを閉じ、ブラウザの保存を許可して再読み込みしてください。",
  toastDuplicateTaskPrefix: "失敗：「",
  toastDuplicateTaskSuffix: "」という名前のメインタスクは既に存在します",
  toastAddMainTaskSuccessPrefix: "メインタスク「",
  toastAddMainTaskSuccessSuffix: "」を追加しました",
  promptEditMainTask: "メインタスク名を編集：",
  toastUpdateMainTaskSuccess: "メインタスク名を更新しました！",
  confirmDeleteMainTaskPrefix: "メインタスク「",
  confirmDeleteMainTaskSuffix:
    "」を削除してもよろしいですか？\n（含まれるすべてのサブタスクと計測記録も削除されます。この操作は元に戻せません）",
  toastDeleteMainTaskPrefix: "メインタスク「",
  toastDeleteMainTaskSuffix: "」を削除しました",
  toastDuplicateSubtaskPrefix: "失敗：「",
  toastDuplicateSubtaskSuffix: "」に同名のサブタスクが既に存在します",
  toastAddSubtaskSuccessPrefix: "サブタスク「",
  toastAddSubtaskSuccessSuffix: "」を追加しました",
  promptEditSubtask: "サブタスク名を編集：",
  toastSubtaskTitleEmpty: "サブタスク名を入力してください！",
  toastDuplicateSubtaskEditPrefix: "失敗：同じ名前のサブタスク「",
  toastDuplicateSubtaskEditSuffix: "」が既に存在します",
  toastUpdateSubtaskSuccess: "サブタスク名を更新しました！",
  toastSubtaskStatusUpdatedPrefix: "「",
  toastSubtaskStatusUpdatedMid: "」のステータスを更新しました：",
  confirmDeleteSubtaskPrefix: "サブタスク「",
  confirmDeleteSubtaskSuffix:
    "」を削除してもよろしいですか？\n（含まれるすべての記録も削除されます。この操作は元に戻せません）",
  toastDeleteSubtaskPrefix: "サブタスク「",
  toastDeleteSubtaskSuffix: "」を削除しました",
  promptEditNote: "メモを編集：",
  toastUpdateNoteSuccess: "メモを更新しました！",
  confirmDeleteRecord:
    "この記録を削除してもよろしいですか？\n（この操作は元に戻せません）",
  toastDeleteRecordSuccess: "記録を削除しました",
  noMainTaskSelected: "メインタスク未選択",
  noSubtaskSelected: "サブタスク未選択",
  noMainTasksAvailable: "メインタスクがありません",
  pleaseAddMainTask: "メインタスクを追加してください",
  pleaseSelectMainTask: "メインタスクを選択してください",
  noMainTasksAvailable: "メインタスクなし",
  pleaseSelectMainTaskFirst: "最初にメインタスクを選択してください",
  pleaseAddSubtask: "サブタスクを追加してください",
  noSubtasksInMainTask: "このメインタスクにはサブタスクがありません",
  pleaseSelectSubtask: "サブタスクを選択してください",
  selectMainTask: "メインタスクを選択",
  noMainTaskAccordionEmpty:
    "メインタスクがありません。「メインタスク管理」をクリックして追加を開始しましょう！",
  btnCancel: "キャンセル",
  btnConfirm: "確認",
  // モーダルタイトル
  modalEditTaskTitle: "メインタスク名の編集",
  modalEditSubtaskTitle: "サブタスク名の編集",

  // プロンプト＆トースト
  promptEditMainTask: "メインタスク名を変更：",
  promptEditSubtask: "サブタスク名を変更：",
  toastDuplicateTaskPrefix: "更新に失敗しました：「",
  toastDuplicateTaskSuffix: "」というメインタスクは既に使用されています",
  toastUpdateMainTaskSuccess: "メインタスク名を更新しました！",
  toastSubtaskTitleEmpty: "サブタスク名は空欄にできません！",
  toastDuplicateSubtaskEditPrefix: "更新に失敗しました：同じサブタスク「",
  toastDuplicateSubtaskEditSuffix: "」が既に存在します",
  toastUpdateSubtaskSuccess: "サブタスク名を更新しました！",

  // タイマー
  currentTask: "現在のタスク：",
  currentMainTaskName: "メインタスクが選択されていません",
  currentSubtaskName: "サブタスクが選択されていません",

  startTimer: "開始",
  pauseTimer: "一時停止",
  continueTimer: "再開",
  stopTimer: "終了",

  note: "メモ",
  noteSample: "メモや振り返りを入力してください",
  noteInfo:
    "タイマーを終了すると、このメモは時間記録と一緒にタスク一覧に保存されます。",

  idleTimer: "無操作警告",
  idle15: "15分",
  idle30: "30分",
  idle45: "45分",
  idle60: "60分",

  showSeconds: "秒数を表示",

  backupReminder:
    "データはブラウザにのみ保存されます。キャッシュを削除するとデータが失われる可能性があるため、定期的にシステムデータからバックアップをダウンロードしてください。",

  completeTimer: "タイマー完了！",
  sessionDuration: "セッション時間",
  noteTitle: "メモ（任意）",
  noteArea: "完了したことや思ったことを記録しましょう...",
  isCompleted: "このタスクを完了済みにする",

  discardRecord: "今回の記録を破棄",
  saveRecord: "記録を保存",
  toastSaveSessionSuccess: "タイマー記録を保存しました！",
  confirmIdle: (minutes) =>
    ` ${minutes}分以上操作がありません。現在のタイマー記録を終了して保存しますか？`,
  toastOffline: "⚠️ 現在オフラインです。データはローカルに安全に保存されます。",
  toastOnline: "🟢 インターネット接続が復旧しました",
  toastDiscardSession: "今回のタイマー記録を破棄しました。",

  //タスクリスト
  downloadCSV: "CSVをダウンロード",
  statusNotStarted: "未着手",
  statusInProgress: "進行中",
  saveFailed: "保存できませんでした。ブラウザの空き容量を確認して再試行してください。",
  saveBusy: "保存中です。しばらくしてから再試行してください。",
  unsavedTaskWarning: "未保存の計測があります。タイマーを停止し、記録を保存または破棄してからタスクを変更してください。",
  statusCompleted: "完了",
  unitDay: "日",
  unitHour: "時間",
  unitMinute: "分",
  viewRecords: "計時とメモの記録を確認",
  labelTotal: "合計",
  recordCountText: "全 {count} 件の記録",
  labelNote: "メモ",
  noNote: "メモなし",
  noRecords: "履歴はありません",
  editNoteTitle: "メモを編集",
  deleteRecordTitle: "履歴を削除",

  //QA
  qaTitle1: "TaskTimer の主な特徴は何ですか？",
  qaBody1:
    "TaskTimerは、便利なタイマーとしてだけでなく、タスクを細かく分けるという考え方も取り入れています。大きな学習目標を小さなステップに分け、それぞれの学習時間や進捗状況を記録する練習にも役立ちます。また、学習進捗バーを通して、自分の成長を視覚的に確認できます。",

  qaTitle2:
    "タイマーの途中で誤って「終了」を押した場合、データは失われますか？",
  qaBody2: "1秒以上計測してから「終了」を押すと、再開、保存、破棄を選べます。",

  qaTitle3: "1秒未満の計測も記録されますか？",
  qaBody3:
    "誤操作による不要なデータの作成を防ぐため、1秒未満の計測で「終了」を押した場合は自動的にリセットされ、保存確認画面は表示されません。",

  qaTitle4: "メモ欄は必須ですか？",
  qaBody4:
    "メモ欄は任意です。そのときの集中した作業内容や具体的な進捗、振り返りなどを記録できます。入力しなくても、計測時間は正常に記録されます。",

  qaTitle5: "タスクや計測データはサーバーにアップロードされますか？",
  qaBody5: "タスク、一時保存、出力ファイルは平文です。端末を保護して定期的にバックアップしてください。 メイン画面で Google Analytics と AdSense を隔離フレームに自動で読み込みます。Google は IP、ページ URL、ブラウザ情報を取得し、Cookie を使用する場合があります。タスクやメモはフレームに送信しません。",

  qaTitle6: "ブラウザやデバイスを変更した場合、データは残りますか？",
  qaBody6:
    "データは1つのブラウザにローカル保存されるため、デバイスを変更したりブラウザのキャッシュを削除したりしても、自動的には同期されません。デバイス間でデータを移行する場合は、「システムデータ」ページの「JSONバックアップのエクスポート」機能を使用することをおすすめします。",

  qaTitle7: "データをバックアップ・復元するにはどうすればよいですか？",
  qaBody71: "「システムデータ」タブを開きます：",
  qaBody72:
    "エクスポート：「JSONバックアップをダウンロード」をクリックすると、日付とバージョン番号が付いたバックアップファイルが自動的に作成されます。",
  qaBody73:
    "復元：「バックアップファイルを選択」をクリックし、以前にエクスポートした JSON ファイルをアップロードすると復元できます。復元すると既存のデータが上書きされるため、ご注意ください。",

  qaTitle8: "ブラウザの履歴を削除するとデータも消えますか？",
  qaBody8:
    "ブラウザのデータを削除する際に「Webサイトのデータと Cookie」や「サイトのストレージを削除」などの項目を選択すると、ローカルに保存されている IndexedDB のデータも削除される可能性があります。データを安全に保管するため、定期的に JSON バックアップをエクスポートすることをおすすめします。",

  qaTitle9:
    "利用した感想や意見を伝えたい場合、開発者にはどのように連絡できますか？",
  qaBody9:
    "ぜひフッターの「フィードバック」からお寄せください！機能へのご提案や利用した感想、困ったことなど、皆さんの声をお待ちしています。TaskTimerが、学習と成長の道のりに寄り添う頼れるツールになれば嬉しいです。",
  //データ
  backupData: "データをバックアップ（JSON）",
  resumeData: "データを復元（JSON）",
  privacyAlertNotice: "タスク、一時保存、出力ファイルは平文です。端末を保護して定期的にバックアップしてください。",
  toastNoDataToExport: "エクスポートするタスクデータがありません！",
  toastExportCSVSuccess: "CSVバックアップのダウンロードが完了しました！",
  csvHeaderMainTask: "メインタスク名",
  csvHeaderSubtask: "サブタスク名",
  csvHeaderStatus: "ステータス",
  csvHeaderTimeRange: "計測時間帯",
  csvHeaderDuration: "時間（秒）",
  csvHeaderNote: "メモ",
  noSubtaskText: "サブタスクなし",
  csvExportFileNamePrefix: "TaskTimer_Backup",
  toastNoDataToBackup: "バックアップするタスクデータがありません！",
  toastExportJSONSuccess: "JSONバックアップのダウンロードが完了しました！",
  toastExportFailed: "エクスポートに失敗しました。再試行してください",
  jsonExportFileNamePrefix: "TaskTimer_Backup",
  toastInvalidBackupFormat:
    "無効なバックアップファイル形式です。正しいJSONファイルか確認してください！",
  confirmImportPrefix: "本当に",
  confirmImportSuffix:
    "件のメインタスクデータを復元しますか？\n⚠️ 注意：現在のシステムデータが上書きされます！",
  toastRestoreSuccess: "データが正常に復元されました！",
  toastParseJSONFailed:
    "ファイルを解析できませんでした。形式が正しいか確認してください！",

  // footer
  footerFeedbackBtn: "フィードバック",
  footerPrivacyBtn: "プライバシーポリシー",

  // Privacy
  privacyTitle: "プライバシーポリシー｜TaskTimer",
  privacyLastUpdated: "最終更新日：2026年12月30日",
  privacySec1Title: "1. ローカルデータの保存",
  privacySec1Text:
    "TaskTimer のタスク、サブタスク、メモ、計測記録は現在のブラウザの IndexedDB に保存されます。言語、テーマ、秒数表示、無操作リマインダーなどの設定は LocalStorage に保存されます。TaskTimer がこれらのアプリデータを開発者のサーバーへ積極的にアップロードすることはありません。サイトデータの削除やブラウザ／端末の変更によりデータが失われる可能性があるため、システムデータ機能から定期的にバックアップをエクスポートしてください。 ページを閉じる際、未保存の時間、タスク ID、メモが復元用にブラウザに一時保存されることがあります。",
  privacySec2Title: "2. アカウントと連絡先情報",
  privacySec2Text:
    "TaskTimer はアカウント登録を必要とせず、アプリ内でユーザープロフィールを作成しません。外部の連絡手段で開発者に連絡した場合、提供された連絡先情報とメッセージは問い合わせへの対応に使用します。不要な機密情報や個人情報は送信しないでください。",
  privacySec3Title: "3. Google Analytics、広告、Cookie",
  privacySec3Text: "メイン画面で Google Analytics と AdSense を隔離フレームに自動で読み込みます。Google は IP、ページ URL、ブラウザ情報を取得し、Cookie を使用する場合があります。タスクやメモはフレームに送信しません。",
  privacySec4Title: "4. サードパーティサービスと外部リソース",
  privacySec4Text: "Bootstrap、アイコン、フォントは当サイトから配信します。外部のアクセス解析や広告サービスへの通信時に、IP アドレスやブラウザ情報が各提供者に伝わる場合があります。",
  privacySec5Title: "5. データの安全性とユーザーの選択",
  privacySec5Text: "タスク、一時保存、出力ファイルは平文です。端末を保護して定期的にバックアップしてください。",
  privacySec6Title: "6. ポリシーの更新と連絡",
  privacySec6Text:
    "製品機能や適用される要件の変更に応じて、本ポリシーを更新する場合があります。最新版と更新日はこのページに掲載します。",
  confirmLeaveTimer: "計測中です。ページを切り替えても計測は続きます。切り替えますか？",
  confirmLeavePaused: "計測は一時停止中で、まだ保存されていません。一時停止のままページを切り替えますか？",
};
