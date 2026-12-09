class_name SeekerMenuSheet
extends UiBottomSheet

signal help_requested
signal music_changed(enabled: bool)
signal battle_shake_changed(enabled: bool)
signal haptics_changed(enabled: bool)
signal chapter_push_changed(enabled: bool)
signal image_model_changed(model: String)

## Index 0 = ikut default server. Nilai harus ada di allowlist server.
const IMAGE_MODELS: Array[String] = [
	"",
	"openai/gpt-image-2",
	"openai/gpt-image-2.5-flare",
	"openai/gpt-image-2.6-flare",
]

@onready var _title: Label = %SeekerMenuTitle
@onready var _music: CheckButton = %MusicEnabled
@onready var _battle_shake: CheckButton = %BattleShake
@onready var _haptics: CheckButton = %Haptics
@onready var _chapter_push: CheckButton = %ChapterPush
@onready var _image_model: OptionButton = %ImageModel

var _configuring := false


func _ready() -> void:
	super._ready()
	%SeekerHelp.pressed.connect(func() -> void: help_requested.emit())
	_music.toggled.connect(_on_music_toggled)
	_battle_shake.toggled.connect(_on_battle_shake_toggled)
	_haptics.toggled.connect(_on_haptics_toggled)
	_chapter_push.toggled.connect(_on_chapter_push_toggled)
	_image_model.clear()
	for model in IMAGE_MODELS:
		_image_model.add_item(tr("SETTINGS_IMAGE_MODEL_DEFAULT") if model.is_empty() else model.trim_prefix("openai/"))
	_image_model.item_selected.connect(_on_image_model_selected)


## Sengaja tanpa aksi akun: Sign in with Google / Sign Out dan Delete Account
## hidup di Seeker Profile bersama identitasnya. Yang tersisa di sini murni
## preference perangkat.
func show_menu(
	push_available: bool = false,
	push_enabled: bool = false,
	music_enabled: bool = true,
	battle_shake_enabled: bool = true,
	haptics_enabled: bool = true,
	image_model: String = ""
) -> void:
	_title.text = tr("SETTINGS_TITLE")
	_configuring = true
	_music.button_pressed = music_enabled
	_battle_shake.button_pressed = battle_shake_enabled
	_haptics.button_pressed = haptics_enabled
	_image_model.select(maxi(IMAGE_MODELS.find(image_model), 0))
	_chapter_push.visible = push_available
	_chapter_push.button_pressed = push_available and push_enabled
	_configuring = false
	open()


func _on_music_toggled(enabled: bool) -> void:
	if not _configuring:
		music_changed.emit(enabled)


func _on_battle_shake_toggled(enabled: bool) -> void:
	if not _configuring:
		battle_shake_changed.emit(enabled)


func _on_haptics_toggled(enabled: bool) -> void:
	if not _configuring:
		haptics_changed.emit(enabled)


func _on_image_model_selected(index: int) -> void:
	if not _configuring:
		image_model_changed.emit(IMAGE_MODELS[index])


func _on_chapter_push_toggled(enabled: bool) -> void:
	if not _configuring:
		chapter_push_changed.emit(enabled)
