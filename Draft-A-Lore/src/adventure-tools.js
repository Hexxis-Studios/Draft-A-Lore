/* Draft A Lore — adventure-tools.js
 * Copyright 2026 Daymien Vanhorn — https://github.com/Hexxis-Studios/Draft-A-Lore
 * Free for noncommercial use under PolyForm Noncommercial 1.0.0 + supplemental
 * terms (see LICENSE.md). Credit to the original author must remain visible.
 * Commercial use requires a license — see COMMERCIAL-LICENSE.md.
 */
DAL = DAL || {};
DAL.ensureAdventure = function(proj){
  if(!proj.adventure){
    proj.adventure = DAL.defaultAdventure(proj.name);
  }
  var adv = proj.adventure;
  /* Fields added after the first release. Filled in additively so an adventure
     saved by an earlier build opens with its work intact. */
  if(!adv.stats) adv.stats = [];
  if(!adv.traits) adv.traits = [];
  if(!adv.flags) adv.flags = [];
  adv.flags.forEach(function(f){ if(!f.id) f.id = DAL.uid('flag'); });
  if(!adv.items) adv.items = [];
  if(!adv.nodes) adv.nodes = [];
  if(!adv.rules) adv.rules = { lockedChoices: 'lock', failures: [] };
  if(!adv.rules.failures) adv.rules.failures = [];
  adv.items.forEach(function(it){ if(!it.id) it.id = DAL.uid('item'); });
  return adv;
};
DAL.renderStoryGraph = function(proj){
  var adv = DAL.ensureAdventure(proj);
  if(!adv.nodes) adv.nodes = [];

  var html = '<div class="canvas-toolbar">'+(DAL.projectGuideButton?DAL.projectGuideButton('rpg'):'')+
    '<button class="tb-btn" data-action="sg-add-node" title="Add scene" aria-label="Add scene"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></button>'+
    ("<button class=\"tb-btn\" data-action=\"sg-connect\" title=\""+DAL.uiLabel("ui_Connect_scenes_3c4adf4","Connect scenes")+"\" aria-label=\""+DAL.uiLabel("ui_Connect_scenes_3c4adf4","Connect scenes")+"\" ")+(DAL.connectMode?'style="background:var(--c-accent-soft);color:var(--c-accent)" aria-pressed="true"':'aria-pressed="false"')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg></button>'+
    '<button class="tb-btn" data-action="sg-delete-sel" title="Delete selected scene" aria-label="Delete selected scene"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/></svg></button>'+
    ("<button class=\"tb-btn mobile-context-action\" data-action=\"selection-menu\" title=\""+DAL.uiLabel("ui_More_actions_for_selected_scene_6726fed","More actions for selected scene")+"\" aria-label=\""+DAL.uiLabel("ui_More_actions_for_selected_scene_6726fed","More actions for selected scene")+"\">&#8942;</button>")+
    '<span class="tb-sep" style="width:1px;height:20px;background:var(--c-border);margin:0 4px"></span>'+
    '<button class="tb-btn" data-action="sg-checkup" title="Story checkup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm"><polyline points="9 11 12 14 20 6"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/></svg></button>'+
    '<span class="tb-sep" style="width:1px;height:20px;background:var(--c-border);margin:0 4px"></span>'+
    DAL.canvasViewControls()+
    '<button class="tb-btn" data-action="fullscreen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon-sm"><path d="M8 3H5a2 2 0 0 0-2 2v3 M21 8V5a2 2 0 0 0-2-2h-3 M3 16v3a2 2 0 0 0 2 2h3 M16 21h3a2 2 0 0 0 2-2v-3"/></svg></button>'+
  '</div>';

  html += '<div class="canvas-container u-fill-canvas'+(adv.nodes.length?'':' empty-canvas')+'" id="canvasContainer"><div class="canvas-inner" id="canvasInner"><div class="canvas-stage" id="canvasStage">';
  html += '<svg class="canvas-svg" id="canvasSvg"></svg>';
  adv.nodes.forEach(function(n){
    var sel = n.id === DAL.selectedNodeId ? ' selected' : '';
    var isStart = n.id === adv.startNodeId ? ' start-node' : '';
    var connectSource = DAL.connectMode && n.id === DAL.connectFromNodeId ? ' connect-source' : '';
    var preview = (n.text||'').substring(0,60);
    var x = Number(n.x), y = Number(n.y);
    if(!Number.isFinite(x)) x = 0;
    if(!Number.isFinite(y)) y = 0;
    var choiceCount = (n.choices||[]).length;
    var choiceLabel = choiceCount + (choiceCount === 1 ? ' choice' : ' choices');
    html += '<div class="canvas-node'+sel+isStart+connectSource+'" data-action="sg-select" data-nid="'+DAL.escapeHtml(n.id)+'" data-sel="rpg-node:'+DAL.escapeHtml(n.id)+'" data-ctx="rpg-node" data-ctx-id="'+DAL.escapeHtml(n.id)+'" data-drop="rpg-item rpg-stat asset" data-asset-bind="node:'+DAL.escapeHtml(n.id)+'" tabindex="0" role="button" aria-label="Scene '+DAL.escapeHtml(n.title||'Untitled')+'. Use arrow keys to move." style="left:'+x+'px;top:'+y+'px">'+
      '<div class="canvas-node-title">'+DAL.escapeHtml(n.title||'Untitled')+'</div>'+
      '<div class="canvas-node-preview">'+DAL.escapeHtml(preview)+'</div>'+
      '<div class="canvas-node-badge">'+choiceLabel+'</div>'+
    '</div>';
  });
  if(!adv.nodes.length){
    html += '<div class="canvas-empty">'+
      ("<div class=\"canvas-empty-title\">"+DAL.uiLabel("tool_storygraph","Story Graph")+"</div>")+
      ("<p style=\"line-height:1.6\">"+DAL.uiLabel("ui_This_is_where_you_build_your_branching_nar_abfe776","This is where you build your branching narrative. Each node is a scene the reader experiences. Connect scenes with choices to create paths through your story.")+"</p>")+
      ("<p style=\"margin-top:8px\">"+DAL.uiLabel("ui_Click_the_button_above_to_create_your_firs_69b712f","Click the + button above to create your first scene.")+"</p>")+
    '</div>';
  }
  html += '</div></div></div>';

  // Scene editor. One component, two presentations: docked beside the canvas on
  // a wide screen, a bottom sheet on a phone. All of that is in .tool-panel, so
  // the markup here carries no layout of its own.
  if(DAL.selectedNodeId){
    var node = adv.nodes.find(function(n){ return n.id === DAL.selectedNodeId; });
    if(node){
      html += '<div class="tool-panel-scrim" data-action="sg-close-detail" aria-hidden="true"></div>';
      html += ("<aside class=\"tool-panel\" id=\"nodeDetailPanel\" role=\"dialog\" aria-label=\""+DAL.uiLabel("ui_Scene_editor_b6eddad","Scene editor")+"\">");
      html += '<div class="tool-panel-header">'+
        '<div class="tool-panel-title">'+(node.title ? DAL.escapeHtml(node.title) : 'Scene Editor')+'</div>'+
        ("<button class=\"tool-panel-close\" data-action=\"sg-close-detail\" title=\""+DAL.uiLabel("ui_Close_scene_editor_70da673","Close scene editor")+"\" aria-label=\""+DAL.uiLabel("ui_Close_scene_editor_70da673","Close scene editor")+"\">&times;</button>")+
        '</div>';
      html += '<div class="tool-panel-body">';
      html += DAL.renderNodeDetail(proj, adv, node);
      html += '</div></aside>';
    }
  }

  return html;
};

DAL.renderNodeDetail = function(proj, adv, node){
  // The panel chrome (title and close button) is supplied by .tool-panel, so
  // this renders only the fields.
  var html = ("<div class=\"form-group\"><label class=\"form-label\">"+DAL.uiLabel("ui_Scene_Title_849b9e2","Scene Title")+"</label><input class=\"form-input\" id=\"nodeTitle\" value=\"")+DAL.escapeHtml(node.title||'')+("\" placeholder=\""+DAL.uiLabel("ui_Scene_title_a614208","Scene title")+"\"></div>");
  html += ("<div class=\"form-group\"><label class=\"form-label\">"+DAL.uiLabel("ui_What_the_Reader_Sees_e202be4","What the Reader Sees")+"</label><textarea class=\"form-textarea\" id=\"nodeText\" style=\"min-height:100px\" placeholder=\""+DAL.uiLabel("ui_Write_the_scene_text_that_the_reader_will__fcf6042","Write the scene text that the reader will experience...")+"\">")+DAL.escapeHtml(node.text||'')+'</textarea></div>';

  html += '<div class="form-group asset-dropzone" data-drop="asset" data-asset-bind="node:'+DAL.escapeHtml(node.id)+("\"><label class=\"form-label\">"+DAL.uiLabel("ui_Scene_Illustrations_6671d41","Scene Illustrations")+"</label>")+
    ("<p style=\"font-size:var(--ts-xs);color:var(--c-text-muted);margin-bottom:4px\">"+DAL.uiLabel("ui_Add_artwork_that_shows_alongside_this_scen_508b46e","Add artwork that shows alongside this scene in the playthrough, or drag one in from the Assets tool.")+"</p>");
  if(node.images && node.images.length){
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">';
    node.images.forEach(function(img, si){
      html += '<div class="scene-ill-thumb">'+
        '<img src="'+DAL.escapeHtml(DAL.imageSrc(proj,img))+'">'+
        '<button class="chapter-ill-remove" data-action="remove-scene-image" data-nid="'+DAL.escapeHtml(node.id)+'" data-img-idx="'+si+'">&times;</button>'+
        '</div>';
    });
    html += '</div>';
  }
  html += '<button class="btn sm" data-action="upload-scene-image" data-nid="'+DAL.escapeHtml(node.id)+("\">"+DAL.uiLabel("ui__Add_Scene_Image_42d00a1","+ Add Scene Image")+"</button>");
  html += '<input type="file" id="sceneImageInput" accept="image/*" style="display:none">';
  html += '</div>';

  html += ("<div class=\"form-group\"><label class=\"form-label\">"+DAL.uiLabel("ui_Start_Node_9681e48","Start Node")+"</label><div style=\"display:flex;align-items:center;gap:8px\"><input type=\"checkbox\" id=\"nodeIsStart\" ")+(adv.startNodeId===node.id?'checked':'')+' data-action="sg-set-start" data-nid="'+DAL.escapeHtml(node.id)+("\"><label for=\"nodeIsStart\" style=\"font-size:var(--ts-sm);cursor:pointer\">"+DAL.uiLabel("ui_Set_as_adventure_start_85952db","Set as adventure start")+"</label></div></div>");

  html += '<div class="form-group"><label class="form-label">Scene Kind '+DAL.infoIcon('A normal scene carries on through its choices. An ending scene closes the run the moment the reader arrives, and the closing screen shows the ending name you give it — useful for tracking which endings a reader has found.')+'</label>'+
    '<select class="form-select" data-node-field="kind" data-nid="'+DAL.escapeHtml(node.id)+'">'+
      '<option value="normal"'+(node.kind!=='ending'?' selected':'')+(">"+DAL.uiLabel("ui_Normal_scene_4e2db66","Normal scene")+"</option>")+
      '<option value="ending"'+(node.kind==='ending'?' selected':'')+(">"+DAL.uiLabel("ui_Ending_the_run_stops_here_c660821","Ending — the run stops here")+"</option>")+
    '</select>';
  if(node.kind === 'ending'){
    html += '<input class="form-input" style="margin-top:4px" value="'+DAL.escapeHtml(node.endingLabel||'')+'" data-node-field="endingLabel" data-nid="'+DAL.escapeHtml(node.id)+("\" placeholder=\""+DAL.uiLabel("ui_Ending_name_e_g_Crowned_in_Bone_181ab2b","Ending name, e.g. Crowned in Bone")+"\">");
  }
  html += '</div>';

  // What changes when the reader arrives
  html += ("<div class=\"form-group\"><label class=\"form-label\">"+DAL.uiLabel("ui_What_Changes_When_Arriving_435c92f","What Changes When Arriving")+"</label><p style=\"font-size:var(--ts-xs);color:var(--c-text-muted);margin-bottom:4px\">"+DAL.uiLabel("ui_Set_up_stats_traits_or_items_that_change_w_5ed5786","Set up stats, traits, or items that change when the reader reaches this scene.")+"</p><div id=\"entryEffectsList\">");
  (node.entryEffects||[]).forEach(function(eff, i){
    html += DAL.renderEffectRow('entry', i, eff, adv);
  });
  html += '</div><button class="btn sm" data-action="sg-add-effect" data-nid="'+DAL.escapeHtml(node.id)+("\" data-effect-type=\"entry\">"+DAL.uiLabel("ui__Add_What_Changes_a09a338","+ Add What Changes")+"</button>");
  var entrySummary = DAL.describeEffectList(node.entryEffects, adv);
  if(entrySummary) html += '<div style="font-size:var(--ts-xs);color:var(--c-text-faint);margin-top:4px;font-style:italic">On arrival: '+DAL.escapeHtml(entrySummary)+'</div>';
  html += '</div>';

  html += '<div class="form-group"><label class="form-label">Choices '+DAL.infoIcon('A choice is a button the reader can tap to leave the current scene. Conditions (optional) hide a choice until the reader meets a requirement, e.g. a stat is high enough or a trait is set. Effects change the story state when the choice is picked — set a flag, raise a stat, give or take an item.')+("</label><p style=\"font-size:var(--ts-xs);color:var(--c-text-muted);margin-bottom:4px\">"+DAL.uiLabel("ui_Each_choice_sends_the_reader_to_another_sc_568ea19","Each choice sends the reader to another scene. Add conditions to control when a choice appears.")+"</p><div id=\"choicesList\" style=\"display:flex;flex-direction:column;gap:8px\">");
  (node.choices||[]).forEach(function(ch, i){
    html += '<div style="border:1px solid var(--c-border);border-radius:var(--radius);padding:8px;margin-bottom:4px">';
    html += '<input class="form-input" style="margin-bottom:4px" value="'+DAL.escapeHtml(ch.label||'')+'" data-choice-label="'+i+'" data-nid="'+DAL.escapeHtml(node.id)+("\" placeholder=\""+DAL.uiLabel("ui_Choice_label_bbe0978","Choice label")+"\">");
    html += '<select class="form-select" style="margin-bottom:4px;font-size:var(--ts-xs)" data-choice-target="'+i+'" data-nid="'+DAL.escapeHtml(node.id)+("\"><option value=\"\">"+DAL.uiLabel("ui__Which_scene_does_this_lead_to__68491d1","— Which scene does this lead to? —")+"</option>");
    adv.nodes.forEach(function(n){ html += '<option value="'+DAL.escapeHtml(n.id)+'"'+(ch.targetNodeId===n.id?' selected':'')+'>'+DAL.escapeHtml(n.title||'Untitled')+'</option>'; });
    html += '</select>';
    var condCount = (ch.conditions||[]).length;
    html += ("<div style=\"font-size:var(--ts-xs);color:var(--c-text-muted);margin-top:4px\">"+DAL.uiLabel("ui_Only_show_this_choice_if__631f62a","Only show this choice if:")+"</div><div id=\"choiceConds")+i+'">';
    (ch.conditions||[]).forEach(function(cond, ci){
      html += DAL.renderConditionRow(node.id, i, ci, cond, adv);
    });
    html += '</div><button class="btn sm" style="margin-top:2px" data-action="sg-add-cond" data-nid="'+DAL.escapeHtml(node.id)+'" data-choice-idx="'+i+("\">"+DAL.uiLabel("ui__Add_Condition_ec91a29","+ Add Condition")+"</button>");
    if(condCount > 1){
      html += ' <select class="form-select" style="width:auto;display:inline-block;font-size:var(--ts-xs)" data-choice-field="condLogic" data-nid="'+DAL.escapeHtml(node.id)+'" data-choice-idx="'+i+'">'+
        '<option value="all"'+(ch.condLogic!=='any'?' selected':'')+(">"+DAL.uiLabel("ui_reader_must_meet_all_of_them_5f08f64","reader must meet all of them")+"</option>")+
        '<option value="any"'+(ch.condLogic==='any'?' selected':'')+(">"+DAL.uiLabel("ui_any_one_of_them_is_enough_5be90a6","any one of them is enough")+"</option></select>");
    }
    if(condCount){
      html += ' <select class="form-select" style="width:auto;display:inline-block;font-size:var(--ts-xs)" data-choice-field="whenLocked" data-nid="'+DAL.escapeHtml(node.id)+'" data-choice-idx="'+i+'">'+
        '<option value="inherit"'+(!ch.whenLocked||ch.whenLocked==='inherit'?' selected':'')+(">"+DAL.uiLabel("ui_when_unmet_follow_story_setting_b210882","when unmet: follow story setting")+"</option>")+
        '<option value="lock"'+(ch.whenLocked==='lock'?' selected':'')+(">"+DAL.uiLabel("ui_when_unmet_show_it_locked_f412491","when unmet: show it locked")+"</option>")+
        '<option value="hide"'+(ch.whenLocked==='hide'?' selected':'')+(">"+DAL.uiLabel("ui_when_unmet_hide_it_c66bf8a","when unmet: hide it")+"</option></select>");
      html += '<div style="font-size:var(--ts-xs);color:var(--c-text-faint);margin-top:4px;font-style:italic">'+DAL.escapeHtml(DAL.describeChoiceGate(ch, adv))+'</div>';
    }
    html += ("<div style=\"font-size:var(--ts-xs);color:var(--c-text-muted);margin-top:4px\">"+DAL.uiLabel("ui_What_changes_when_this_choice_is_picked__7765adf","What changes when this choice is picked:")+"</div><div id=\"choiceEffs")+i+'">';
    (ch.effects||[]).forEach(function(eff, ei){
      html += DAL.renderEffectRow('choice'+i, ei, eff, adv, node.id, i);
    });
    html += '</div><button class="btn sm" style="margin-top:2px" data-action="sg-add-choice-effect" data-nid="'+DAL.escapeHtml(node.id)+'" data-choice-idx="'+i+("\">"+DAL.uiLabel("ui__Add_What_Changes_a09a338","+ Add What Changes")+"</button>");
    var effSummary = DAL.describeEffectList(ch.effects, adv);
    if(effSummary) html += '<div style="font-size:var(--ts-xs);color:var(--c-text-faint);margin-top:4px;font-style:italic">'+DAL.escapeHtml(effSummary.charAt(0).toUpperCase()+effSummary.slice(1))+'</div>';
    html += '<button class="btn sm danger" style="margin-top:4px" data-action="sg-delete-choice" data-nid="'+DAL.escapeHtml(node.id)+'" data-choice-idx="'+i+("\">"+DAL.uiLabel("ui_Delete_Choice_1701a31","Delete Choice")+"</button>");
    html += '</div>';
  });
  html += '</div><button class="btn sm" data-action="sg-add-choice" data-nid="'+DAL.escapeHtml(node.id)+("\">"+DAL.uiLabel("ui__Add_Choice_6df1754","+ Add Choice")+"</button></div>");

  html += DAL.renderAudioBinding(proj, node, 'node', node.id);

  html += '<button class="btn sm danger" style="margin-top:12px" data-action="sg-delete-node" data-nid="'+DAL.escapeHtml(node.id)+("\">"+DAL.uiLabel("ui_Delete_Scene_76b6f8a","Delete Scene")+"</button>");
  return html;
};

DAL.EFFECT_TYPES = [
  { value: 'stat', label: 'Stat' },
  { value: 'trait', label: 'Trait' },
  { value: 'inventory', label: 'Item' },
  { value: 'equip', label: 'Equipment' },
  { value: 'flag', label: 'Flag' },
  { value: 'goto', label: 'Send to' },
  { value: 'end', label: 'End story' }
];

DAL.EFFECT_OPS = {
  stat: [{ value: 'add', label: 'goes up by' }, { value: 'subtract', label: 'goes down by' }, { value: 'set', label: 'becomes' }],
  trait: [{ value: 'grant', label: 'is set' }, { value: 'remove', label: 'is cleared' }, { value: 'toggle', label: 'flips' }, { value: 'set', label: 'is set to' }],
  inventory: [{ value: 'give', label: 'is gained' }, { value: 'remove', label: 'is lost' }],
  equip: [{ value: 'equip', label: 'is equipped' }, { value: 'unequip', label: 'is put away' }],
  flag: [{ value: 'set', label: 'is set' }, { value: 'clear', label: 'is cleared' }],
  goto: [{ value: 'redirect', label: 'straight away' }],
  end: [{ value: 'ending', label: 'as an ending' }, { value: 'failure', label: 'as a failure' }]
};

DAL.effectDefaults = function(type){
  var ops = DAL.EFFECT_OPS[type] || DAL.EFFECT_OPS.stat;
  var eff = { type: type, key: '', op: ops[0].value, value: '' };
  if(type === 'stat') eff.value = 1;
  if(type === 'inventory') eff.value = 1;
  return eff;
};

/* Which effect shapes still need a typed value beside key and operator. */
DAL.effNeedsValue = function(eff){
  if(eff.type === 'stat') return true;
  if(eff.type === 'inventory') return true;
  if(eff.type === 'trait') return eff.op === 'set';
  if(eff.type === 'end') return true;
  return false;
};

DAL.renderEffectRow = function(prefix, idx, eff, adv, nid, choiceIdx){
  var type = prefix.indexOf('choice') === 0 ? 'choice' : 'entry';
  var lists = DAL.rpgPickLists(adv);
  var kind = eff.type || 'stat';
  var attrs = ' data-eff-type="'+type+'" data-nid="'+DAL.escapeHtml(nid||'')+'" data-choice-idx="'+(choiceIdx!==undefined?choiceIdx:'')+'" data-idx="'+idx+'"';
  function sel(field, opts, current, width, placeholder){
    return '<select class="form-select" style="'+width+';font-size:var(--ts-xs)" data-eff-field="'+field+'"'+attrs+'>'+
      DAL.rpgOptions(opts, current, placeholder)+'</select>';
  }
  var html = '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px;align-items:center">';
  html += sel('type', DAL.EFFECT_TYPES, kind, 'flex:1 1 42%;min-width:104px');

  if(kind === 'flag'){
    var listId = 'effflags_'+(nid||'x')+'_'+prefix+'_'+idx;
    html += '<input class="form-input" style="flex:1 1 42%;min-width:104px;font-size:var(--ts-xs)" list="'+DAL.escapeHtml(listId)+'" value="'+DAL.escapeHtml(eff.key||'')+'" data-eff-field="key"'+attrs+(" placeholder=\""+DAL.uiLabel("ui_flag_name_7d9737a","flag name")+"\">");
    html += '<datalist id="'+DAL.escapeHtml(listId)+'">';
    lists.flags.forEach(function(f){ html += '<option value="'+DAL.escapeHtml(f.value)+'"></option>'; });
    html += '</datalist>';
  } else if(kind === 'end'){
    /* An ending needs a label, not a reference to anything else. */
    html += '<input class="form-input" style="flex:1 1 42%;min-width:104px;font-size:var(--ts-xs)" value="'+DAL.escapeHtml(eff.key||'')+'" data-eff-field="key"'+attrs+(" placeholder=\""+DAL.uiLabel("ui_ending_name_ee3a922","ending name")+"\">");
  } else {
    var keyList = kind === 'stat' ? lists.stats : kind === 'trait' ? lists.traits :
      (kind === 'inventory' || kind === 'equip') ? lists.items : lists.nodes;
    var hint = kind === 'goto' ? '— which scene? —' : '— pick one —';
    html += sel('key', keyList, eff.key, 'flex:1 1 42%;min-width:104px', hint);
  }

  html += sel('op', DAL.EFFECT_OPS[kind] || DAL.EFFECT_OPS.stat, eff.op, 'flex:1 1 52%;min-width:126px');

  if(DAL.effNeedsValue(eff)){
    var v = (eff.value === undefined || eff.value === null) ? '' : eff.value;
    var ph = kind === 'inventory' ? 'qty' : (kind === 'end' ? 'message' : 'value');
    var w = kind === 'end' ? 'flex:1 1 60%;min-width:120px' : 'width:58px';
    html += '<input class="form-input" style="'+w+';font-size:var(--ts-xs)" value="'+DAL.escapeHtml(String(v))+'" data-eff-field="value"'+attrs+' placeholder="'+ph+'">';
  }

  html += '<button class="btn sm danger" style="width:24px;padding:0" data-action="sg-delete-effect"'+attrs+'>&times;</button>';
  html += '</div>';
  return html;
};

/* Plain sentence for a list of effects, used under the editor rows and in the
   playthrough change log. */
DAL.describeEffectList = function(effects, adv){
  var list = (effects||[]).filter(function(e){ return e && e.type; });
  if(!list.length) return '';
  return list.map(function(e){ return DAL.rpg.describeEffect(e, adv); }).join(', then ') + '.';
};

/* Option list for a picker. A stored value that matches nothing stays selected
   and is marked "missing" — renaming or deleting a stat must never silently
   repoint a condition at whatever happens to sit first in the list. */
DAL.rpgOptions = function(opts, current, placeholder){
  var html = '', found = false, cur = (current === undefined || current === null) ? '' : String(current);
  if(placeholder) html += '<option value=""'+(cur===''?' selected':'')+'>'+DAL.escapeHtml(placeholder)+'</option>';
  opts.forEach(function(o){
    if(o.value === cur) found = true;
    html += '<option value="'+DAL.escapeHtml(o.value)+'"'+(o.value===cur?' selected':'')+'>'+DAL.escapeHtml(o.label)+'</option>';
  });
  if(cur !== '' && !found) html += '<option value="'+DAL.escapeHtml(cur)+'" selected>'+DAL.escapeHtml(cur)+' — missing</option>';
  return html;
};

/* Every picker list the condition and effect rows draw from. Slots are inferred
   from the items that actually use them, so the list stays honest. */
DAL.rpgPickLists = function(adv){
  var lists = { stats: [], numStats: [], traits: [], items: [], nodes: [], slots: [], flags: [] };
  (adv.stats||[]).forEach(function(s){
    var row = { value: s.key, label: s.label || s.key };
    lists.stats.push(row);
    if((s.type||'number') === 'number') lists.numStats.push(row);
  });
  (adv.traits||[]).forEach(function(t){ lists.traits.push({ value: t.key, label: t.label || t.key }); });
  (adv.items||[]).forEach(function(it){ lists.items.push({ value: it.id || it.name, label: it.name || 'Untitled item' }); });
  (adv.nodes||[]).forEach(function(n){ lists.nodes.push({ value: n.id, label: n.title || 'Untitled scene' }); });
  var seen = {};
  (adv.items||[]).forEach(function(it){
    var s = it.slot || 'none';
    if(s === 'none' || seen[s]) return;
    seen[s] = 1;
    lists.slots.push({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) });
  });
  DAL.rpg.flagKeys(adv).forEach(function(f){ lists.flags.push({ value: f, label: f }); });
  return lists;
};

DAL.CONDITION_TYPES = [
  { value: 'stat', label: 'Stat' },
  { value: 'trait', label: 'Trait' },
  { value: 'item', label: 'Item held' },
  { value: 'equipped', label: 'Equipped' },
  { value: 'slot', label: 'Gear slot' },
  { value: 'flag', label: 'Flag' },
  { value: 'visited', label: 'Visited' }
];

DAL.CONDITION_OPS = {
  stat: [{ value: '>=', label: 'is at least' }, { value: '<=', label: 'is at most' },
         { value: '>', label: 'is more than' }, { value: '<', label: 'is less than' },
         { value: '==', label: 'equals' }, { value: '!=', label: 'does not equal' }],
  trait: [{ value: 'active', label: 'is set' }, { value: 'inactive', label: 'is not set' }],
  item: [{ value: 'has', label: 'is carried' }, { value: '!has', label: 'is not carried' },
         { value: 'count', label: 'count is at least' }, { value: 'countLte', label: 'count is at most' }],
  equipped: [{ value: 'is', label: 'is equipped' }, { value: 'isNot', label: 'is not equipped' }],
  slot: [{ value: 'filled', label: 'has something in it' }, { value: 'empty', label: 'is empty' }],
  flag: [{ value: 'set', label: 'is set' }, { value: 'unset', label: 'is not set' }],
  visited: [{ value: 'yes', label: 'has been visited' }, { value: 'no', label: 'has not been visited' }]
};

/* The sensible starting shape for a freshly switched condition type, so the
   stored operator always belongs to the chosen type. */
DAL.conditionDefaults = function(type){
  var ops = DAL.CONDITION_OPS[type] || DAL.CONDITION_OPS.stat;
  return { type: type, key: '', op: ops[0].value, value: type === 'stat' ? 0 : '' };
};

/* Which condition types still need a typed value beside key and operator. */
DAL.condNeedsValue = function(cond){
  if(cond.type === 'stat') return true;
  return cond.type === 'item' && (cond.op === 'count' || cond.op === 'countLte');
};

DAL.renderConditionRow = function(nid, choiceIdx, condIdx, cond, adv){
  var lists = DAL.rpgPickLists(adv);
  var type = cond.type || 'stat';
  var attrs = ' data-nid="'+DAL.escapeHtml(nid)+'" data-choice-idx="'+choiceIdx+'" data-cond-idx="'+condIdx+'"';
  function sel(field, opts, current, width, placeholder){
    return '<select class="form-select" style="'+width+';font-size:var(--ts-xs)" data-cond-field="'+field+'"'+attrs+'>'+
      DAL.rpgOptions(opts, current, placeholder)+'</select>';
  }
  var html = '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px;align-items:center">';
  html += sel('type', DAL.CONDITION_TYPES, type, 'flex:1 1 42%;min-width:104px');

  var keyList = type === 'stat' ? lists.stats :
    type === 'trait' ? lists.traits :
    (type === 'item' || type === 'equipped') ? lists.items :
    type === 'slot' ? lists.slots :
    type === 'visited' ? lists.nodes : lists.flags;
  var keyHint = type === 'slot' ? '— which slot? —' : (type === 'visited' ? '— which scene? —' : '— pick one —');

  if(type === 'flag'){
    /* Flags are declared by being used rather than in a table, so known flags
       are offered as suggestions without blocking a brand new name. */
    var listId = 'flags_'+nid+'_'+choiceIdx+'_'+condIdx;
    html += '<input class="form-input" style="flex:1;min-width:104px;font-size:var(--ts-xs)" list="'+DAL.escapeHtml(listId)+'" value="'+DAL.escapeHtml(cond.key||'')+'" data-cond-field="key"'+attrs+(" placeholder=\""+DAL.uiLabel("ui_flag_name_7d9737a","flag name")+"\">");
    html += '<datalist id="'+DAL.escapeHtml(listId)+'">';
    lists.flags.forEach(function(f){ html += '<option value="'+DAL.escapeHtml(f.value)+'"></option>'; });
    html += '</datalist>';
  } else {
    html += sel('key', keyList, cond.key, 'flex:1 1 42%;min-width:104px', keyHint);
  }

  html += sel('op', DAL.CONDITION_OPS[type] || DAL.CONDITION_OPS.stat, cond.op, 'flex:1 1 52%;min-width:126px');

  if(DAL.condNeedsValue(cond)){
    var v = (cond.value === undefined || cond.value === null) ? '' : cond.value;
    html += '<input class="form-input" style="width:58px;font-size:var(--ts-xs)" value="'+DAL.escapeHtml(String(v))+'" data-cond-field="value"'+attrs+(" placeholder=\""+DAL.uiLabel("ui_value_cd42404","value")+"\">");
  }

  html += '<button class="btn sm danger" style="width:24px;padding:0" data-action="sg-delete-cond"'+attrs+'>&times;</button>';
  html += '</div>';
  return html;
};

/* One plain sentence for the whole gate, so an author can read a choice's
   requirements without decoding the rows above it. */
DAL.describeChoiceGate = function(ch, adv){
  var conds = (ch.conditions||[]).filter(function(c){ return c && c.type; });
  if(!conds.length) return 'Always shown.';
  var joiner = (ch.condLogic === 'any') ? ' or ' : ' and ';
  var parts = conds.map(function(c){ return DAL.rpg.describeCondition(c, adv); });
  return 'Shown when ' + parts.join(joiner) + '.';
};
DAL.renderStatsTraits = function(proj){
  var adv = DAL.ensureAdventure(proj);
  var html = '<div class="u-measure-mid">';

  html += ("<p style=\"color:var(--c-text-muted);font-size:var(--ts-sm);margin-bottom:16px;line-height:1.6\">"+DAL.uiLabel("ui_Stats_are_numbers_that_track_things_like_H_e87937d","Stats are numbers that track things like Health, Gold, or Strength. Traits are yes/no flags like \"Knows Lockpicking\" or \"Has Met the King.\" Both are used to control which choices appear for the reader.")+"</p>");

  html += '<div class="section-header"><div class="section-title">Stats (Numbers) '+DAL.infoIcon('Stats are numeric values like Health, Gold or Charisma. Use them in conditions (e.g. only show a choice if Health > 5) and change them with effects when a choice is picked.')+("</div><button class=\"btn primary\" data-action=\"sg-add-stat\">"+DAL.uiLabel("ui__Add_Stat_8e2b1ec","+ Add Stat")+"</button></div>");
  html += ("<div class=\"card\" style=\"margin-bottom:20px\"><table class=\"stats-table\"><thead><tr><th>"+DAL.uiLabel("ui_Key_99a52df","Key")+"</th><th>"+DAL.uiLabel("label","Label")+"</th><th>"+DAL.uiLabel("ui_Type_baaddf7","Type")+"</th><th>"+DAL.uiLabel("ui_Default_21b111c","Default")+"</th><th>Min ")+DAL.infoIcon('The lowest this stat can go. Any change that would drop below it stops here instead, so Health cannot fall past zero and gold cannot go negative. Leave blank for no floor.')+'</th><th>Max '+DAL.infoIcon('The highest this stat can go. Healing past a full Health bar stops at the maximum. A maximum also gives the playthrough panel a bar to draw. Leave blank for no ceiling.')+'</th><th></th></tr></thead><tbody>';
  (adv.stats||[]).forEach(function(s, i){
    var numeric = (s.type||'number') === 'number';
    html += '<tr><td><input value="'+DAL.escapeHtml(s.key)+'" data-stat-field="key" data-idx="'+i+'"></td>'+
      '<td><input value="'+DAL.escapeHtml(s.label)+'" data-stat-field="label" data-idx="'+i+'"></td>'+
      '<td><select data-stat-field="type" data-idx="'+i+'"><option value="number"'+(s.type==='number'?' selected':'')+(">"+DAL.uiLabel("ui_number_12886f9","number")+"</option><option value=\"text\"")+(s.type==='text'?' selected':'')+(">"+DAL.uiLabel("ui_text_982d9e3","text")+"</option><option value=\"boolean\"")+(s.type==='boolean'?' selected':'')+(">"+DAL.uiLabel("ui_boolean_bf84d3d","boolean")+"</option></select></td>")+
      '<td><input value="'+DAL.escapeHtml(String(s.default))+'" data-stat-field="default" data-idx="'+i+'"></td>'+
      '<td>'+(numeric?'<input value="'+DAL.escapeHtml(s.min===undefined||s.min===null?'':String(s.min))+'" data-stat-field="min" data-idx="'+i+("\" style=\"width:56px\" placeholder=\""+DAL.uiLabel("ui_none_140bedb","none")+"\">"):'<span style="color:var(--c-text-faint)">—</span>')+'</td>'+
      '<td>'+(numeric?'<input value="'+DAL.escapeHtml(s.max===undefined||s.max===null?'':String(s.max))+'" data-stat-field="max" data-idx="'+i+("\" style=\"width:56px\" placeholder=\""+DAL.uiLabel("ui_none_140bedb","none")+"\">"):'<span style="color:var(--c-text-faint)">—</span>')+'</td>'+
      '<td><button class="btn sm danger" data-action="sg-delete-stat" data-idx="'+i+'">&times;</button></td></tr>';
  });
  if(!adv.stats||!adv.stats.length) html += ("<tr><td colspan=\"7\" style=\"text-align:center;color:var(--c-text-faint)\">"+DAL.uiLabel("ui_No_stats_defined_59d7d48","No stats defined")+"</td></tr>");
  html += '</tbody></table></div>';

  html += '<div class="section-header"><div class="section-title">Traits (Yes/No Flags) '+DAL.infoIcon('Traits are simple on/off flags — e.g. “met the king”, “has sword”, “trusted by rebels”. They cost nothing to track and are perfect for branching conditions: show a choice only when a trait is set.')+("</div><button class=\"btn primary\" data-action=\"sg-add-trait\">"+DAL.uiLabel("ui__Add_Trait_57ffd42","+ Add Trait")+"</button></div>");
  html += ("<div class=\"card\"><table class=\"stats-table\"><thead><tr><th>"+DAL.uiLabel("ui_Key_99a52df","Key")+"</th><th>"+DAL.uiLabel("label","Label")+"</th><th>"+DAL.uiLabel("ui_Description_526e008","Description")+"</th><th>"+DAL.uiLabel("ui_Default_21b111c","Default")+"</th><th></th></tr></thead><tbody>");
  (adv.traits||[]).forEach(function(t, i){
    html += '<tr><td><input value="'+DAL.escapeHtml(t.key)+'" data-trait-field="key" data-idx="'+i+'"></td>'+
      '<td><input value="'+DAL.escapeHtml(t.label)+'" data-trait-field="label" data-idx="'+i+'"></td>'+
      '<td><input value="'+DAL.escapeHtml(t.description)+'" data-trait-field="description" data-idx="'+i+'"></td>'+
      '<td><select data-trait-field="defaultActive" data-idx="'+i+'"><option value="true"'+(t.defaultActive?' selected':'')+(">"+DAL.uiLabel("ui_active_9687961","active")+"</option><option value=\"false\"")+(!t.defaultActive?' selected':'')+(">"+DAL.uiLabel("ui_inactive_d102261","inactive")+"</option></select></td>")+
      '<td><button class="btn sm danger" data-action="sg-delete-trait" data-idx="'+i+'">&times;</button></td></tr>';
  });
  if(!adv.traits||!adv.traits.length) html += ("<tr><td colspan=\"5\" style=\"text-align:center;color:var(--c-text-faint)\">"+DAL.uiLabel("ui_No_traits_defined_3a7c276","No traits defined")+"</td></tr>");
  html += '</tbody></table></div>';

  html += '<div style="margin-top:24px">'+DAL.renderFailureRules(adv)+'</div>';

  html += '</div>';
  return html;
};

/* The checkup is a modal rather than a tab: the tool strip is already full at
   phone width, and this is something an author opens, reads and closes. */
DAL.renderCheckup = function(adv){
  var report = DAL.rpg.audit(adv);
  if(report.ok){
    return ("<p style=\"font-size:var(--ts-sm);color:var(--c-text-muted);line-height:1.6\">"+DAL.uiLabel("ui_Nothing_to_fix_Every_scene_can_be_reached__e71a1a2","Nothing to fix. Every scene can be reached, every choice leads somewhere, and every requirement names something that still exists.")+"</p>");
  }
  var html = '<p style="font-size:var(--ts-sm);color:var(--c-text-muted);margin-bottom:12px;line-height:1.6">'+
    report.problems + (report.problems === 1 ? ' problem' : ' problems') + ' and ' +
    report.warnings + (report.warnings === 1 ? ' thing worth a look' : ' things worth a look') +
    '. Problems stop a reader; the rest are choices only you can make.</p>';
  ['problem','warning'].forEach(function(level){
    var rows = report.issues.filter(function(i){ return i.level === level; });
    if(!rows.length) return;
    html += '<div class="checkup-head">'+(level === 'problem' ? 'Problems' : 'Worth a look')+'</div>';
    rows.forEach(function(i){
      html += '<div class="checkup-row '+level+'">'+
        '<div class="checkup-scope">'+DAL.escapeHtml(i.scope)+'</div>'+
        '<div class="checkup-text">'+DAL.escapeHtml(i.text)+'</div>'+
        (i.nodeId ? '<button class="btn sm" data-action="checkup-goto" data-nid="'+DAL.escapeHtml(i.nodeId)+("\">"+DAL.uiLabel("ui_Open_scene_12bf880","Open scene")+"</button>") : '')+
      '</div>';
    });
  });
  return html;
};

DAL.openCheckup = function(){
  var proj = DAL.state.projects[DAL.currentProjectId];
  var adv = DAL.ensureAdventure(proj);
  DAL.modal((DAL.i18n?DAL.i18n.text("ui_Story_Checkup_bfc2e7a","Story Checkup"):"Story Checkup"), DAL.renderCheckup(adv), { wide: true });
};

/* Rules that end a run on their own, without the author wiring an ending
   scene into every dangerous branch. */
/* Failure rules and scene kind are edited from both typed inputs and selects,
   so both handlers funnel through here. */
DAL.applyFailureField = function(el){
  var proj = DAL.state.projects[DAL.currentProjectId];
  var adv = DAL.ensureAdventure(proj);
  var rule = adv.rules.failures[parseInt(el.getAttribute('data-idx'))];
  if(!rule) return false;
  var field = el.getAttribute('data-failure-field');
  rule[field] = field === 'value' ? (parseFloat(el.value) || 0) : el.value;
  DAL.saveState();
  return true;
};

DAL.applyNodeField = function(el){
  var proj = DAL.state.projects[DAL.currentProjectId];
  var adv = DAL.ensureAdventure(proj);
  var node = DAL.rpg.nodeById(adv, el.getAttribute('data-nid'));
  if(!node) return false;
  node[el.getAttribute('data-node-field')] = el.value;
  DAL.saveState();
  return true;
};

DAL.isAdventureEditControl = function(el){
  return !!(el && el.matches && el.matches(
    '#nodeTitle,#nodeText,[data-node-field],[data-choice-label],[data-choice-target],'+
    '[data-choice-field],[data-cond-field],[data-eff-field],[data-failure-field],'+
    '[data-stat-field],[data-flag-field],[data-trait-field],[data-item-field],'+
    '[data-item-use-field],[data-slot-field],[data-adv-rule],[data-adv-capacity]'
  ));
};

DAL.captureAdventureEdit = function(el){
  if(!DAL.isAdventureEditControl(el) || el._dalHistoryCaptured) return;
  DAL.pushHistory();
  el._dalHistoryCaptured = true;
};

DAL.renderFailureRules = function(adv){
  var numStats = (adv.stats||[]).filter(function(s){ return (s.type||'number') === 'number'; });
  var rules = DAL.rpg.rules(adv).failures;
  var html = '<div class="section-header"><div class="section-title">Run-Ending Rules '+DAL.infoIcon('A run-ending rule watches one stat and stops the story the moment it crosses a line — Health dropping to zero, or a Suspicion meter filling up. The reader sees the title and the closing line you write here.')+'</div><button class="btn primary" data-action="sg-add-failure"'+(numStats.length?'':' disabled')+(">"+DAL.uiLabel("ui__Add_Rule_98315fd","+ Add Rule")+"</button></div>");
  html += '<div class="card" style="margin-bottom:20px">';
  if(!numStats.length){
    html += ("<div style=\"padding:12px;color:var(--c-text-faint);font-size:var(--ts-sm)\">"+DAL.uiLabel("ui_Add_a_number_stat_first_then_a_rule_can_wa_5ed4ed5","Add a number stat first, then a rule can watch it.")+"</div>");
  } else {
    html += ("<table class=\"stats-table\"><thead><tr><th>"+DAL.uiLabel("ui_Stat_194535a","Stat")+"</th><th>"+DAL.uiLabel("ui_When_it_f2950e0","When it")+"</th><th>"+DAL.uiLabel("ui_Value_8e37953","Value")+"</th><th>"+DAL.uiLabel("worldField_title","Title")+"</th><th>"+DAL.uiLabel("ui_Closing_Line_73b8124","Closing Line")+"</th><th></th></tr></thead><tbody>");
    rules.forEach(function(r, i){
      html += '<tr><td><select data-failure-field="statKey" data-idx="'+i+'">'+
        DAL.rpgOptions(numStats.map(function(s){ return { value: s.key, label: s.label || s.key }; }), r.statKey, '— pick a stat —')+'</select></td>'+
        '<td><select data-failure-field="op" data-idx="'+i+'">'+
        DAL.rpgOptions(DAL.FAILURE_OPS, r.op || '<=')+'</select></td>'+
        '<td><input value="'+DAL.escapeHtml(String(r.value === undefined ? 0 : r.value))+'" data-failure-field="value" data-idx="'+i+'" style="width:56px" inputmode="numeric"></td>'+
        '<td><input value="'+DAL.escapeHtml(r.label||'')+'" data-failure-field="label" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_Bled_dry_7432b75","Bled dry")+"\"></td>")+
        '<td><input value="'+DAL.escapeHtml(r.message||'')+'" data-failure-field="message" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_The_hall_goes_quiet_around_you__d743ec1","The hall goes quiet around you.")+"\"></td>")+
        '<td><button class="btn sm danger" data-action="sg-delete-failure" data-idx="'+i+'">&times;</button></td></tr>';
      html += '<tr><td colspan="6" style="padding-top:0;font-size:var(--ts-xs);color:var(--c-text-faint);font-style:italic">'+
        (r.statKey && DAL.rpg.statDef(adv, r.statKey) ? 'The run ends when '+DAL.escapeHtml(DAL.rpg.describeFailure(r, adv))+'.' : 'This rule watches a stat that no longer exists, so it never fires.')+'</td></tr>';
    });
    if(!rules.length) html += ("<tr><td colspan=\"6\" style=\"text-align:center;color:var(--c-text-faint)\">"+DAL.uiLabel("ui_No_run_ending_rules_only_ending_scenes_fin_a2dbbfe","No run-ending rules — only ending scenes finish a run")+"</td></tr>");
    html += '</tbody></table>';
  }
  html += '</div>';
  return html;
};

DAL.FAILURE_OPS = [
  { value: '<=', label: 'drops to or below' },
  { value: '<', label: 'falls below' },
  { value: '>=', label: 'reaches or passes' },
  { value: '>', label: 'goes above' },
  { value: '==', label: 'equals' },
  { value: '!=', label: 'is anything but' }
];
DAL.renderItems = function(proj){
  var adv = DAL.ensureAdventure(proj);
  var html = '<div class="u-measure-wide">';
  html += ("<p style=\"color:var(--c-text-muted);font-size:var(--ts-sm);margin-bottom:16px;line-height:1.6\">"+DAL.uiLabel("ui_Define_the_items_readers_can_find_during_y_9cf6cc5","Define the items readers can find during your story — keys, weapons, potions, treasure. Upload illustrations to show what each item looks like. Items can be checked in conditions to control which choices appear.")+"</p>");
  html += ("<div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("ui_Items_fb8e7a1","Items")+"</div><button class=\"btn primary\" data-action=\"sg-add-item\">"+DAL.uiLabel("ui__Add_Item_24da0c7","+ Add Item")+"</button></div>");
  html += ("<div class=\"card\"><table class=\"stats-table\"><thead><tr><th>"+DAL.uiLabel("ui_Image_1aa4cb0","Image")+"</th><th>"+DAL.uiLabel("worldField_name","Name")+"</th><th>"+DAL.uiLabel("ui_Description_526e008","Description")+"</th><th>"+DAL.uiLabel("ui_Stackable_29681e4","Stackable")+"</th><th>"+DAL.uiLabel("ui_Max_Stack_46b59b5","Max Stack")+"</th><th>"+DAL.uiLabel("ui_Slot_7968978","Slot")+"</th><th>"+DAL.uiLabel("ui_Icon_a35abcd","Icon")+"</th><th></th></tr></thead><tbody>");
  (adv.items||[]).forEach(function(it, i){
    html += '<tr><td><div class="item-image-cell">'+
      (it.imageDataUrl?'<img src="'+DAL.escapeHtml(it.imageDataUrl)+'" class="item-thumb">':'<div class="item-thumb-placeholder">—</div>')+
      '<div style="display:flex;flex-direction:column;gap:2px">'+
      '<button class="btn sm" style="font-size:10px;padding:2px 6px" data-action="upload-item-image" data-idx="'+i+'">'+(it.imageDataUrl?'Change':'Upload')+'</button>'+
      (it.imageDataUrl?'<button class="btn sm danger" style="font-size:10px;padding:2px 6px" data-action="remove-item-image" data-idx="'+i+("\">"+DAL.uiLabel("remove","Remove")+"</button>"):'')+
      '</div></div></td>'+
      '<td><input value="'+DAL.escapeHtml(it.name)+'" data-item-field="name" data-idx="'+i+'"></td>'+
      '<td><input value="'+DAL.escapeHtml(it.description)+'" data-item-field="description" data-idx="'+i+'"></td>'+
      '<td><select data-item-field="stackable" data-idx="'+i+'"><option value="false"'+(!it.stackable?' selected':'')+(">"+DAL.uiLabel("ui_No_1ea442a","No")+"</option><option value=\"true\"")+(it.stackable?' selected':'')+(">"+DAL.uiLabel("ui_Yes_85a39ab","Yes")+"</option></select></td>")+
      '<td><input value="'+DAL.escapeHtml(String(it.maxStack||1))+'" data-item-field="maxStack" data-idx="'+i+'" style="width:40px"></td>'+
      '<td><select data-item-field="slot" data-idx="'+i+'"><option value="none"'+(it.slot==='none'||!it.slot?' selected':'')+(">"+DAL.uiLabel("ui_none_140bedb","none")+"</option><option value=\"head\"")+(it.slot==='head'?' selected':'')+(">"+DAL.uiLabel("ui_head_9f2e6d3","head")+"</option><option value=\"body\"")+(it.slot==='body'?' selected':'')+(">"+DAL.uiLabel("ui_body_230d835","body")+"</option><option value=\"weapon\"")+(it.slot==='weapon'?' selected':'')+(">"+DAL.uiLabel("ui_weapon_c68fef1","weapon")+"</option><option value=\"accessory\"")+(it.slot==='accessory'?' selected':'')+(">"+DAL.uiLabel("ui_accessory_1a460ac","accessory")+"</option></select></td>")+
      '<td><input value="'+DAL.escapeHtml(it.symbol||'')+'" data-item-field="symbol" data-idx="'+i+'" style="width:30px;text-align:center"></td>'+
      '<td><button class="btn sm danger" data-action="sg-delete-item" data-idx="'+i+'">&times;</button></td></tr>';
  });
  if(!adv.items||!adv.items.length) html += ("<tr><td colspan=\"8\" style=\"text-align:center;color:var(--c-text-faint)\">"+DAL.uiLabel("ui_No_items_defined_801b73d","No items defined")+"</td></tr>");
  html += '</tbody></table></div>';
  html += '<input type="file" id="itemImageInput" accept="image/*" style="display:none">';
  html += '</div>';
  return html;
};
DAL.renderPlaytest = function(proj){
  var adv = DAL.ensureAdventure(proj);
  if(!adv.nodes || !adv.nodes.length){
    return ("<div class=\"empty-state\"><h3>"+DAL.uiLabel("ui_No_Scenes_Yet_c83f389","No Scenes Yet")+"</h3><p>"+DAL.uiLabel("ui_Add_scenes_in_the_Story_Graph_first_then_c_5f1b08a","Add scenes in the Story Graph first, then come back here to play through your story.")+"</p></div>");
  }
  if(!adv.startNodeId) adv.startNodeId = adv.nodes[0].id;

  if(!DAL.playtestState){
    DAL.initPlaytest(adv);
  }

  var currentNode = DAL.rpg.currentNode(DAL.playtestState, adv);
  if(!currentNode){ DAL.initPlaytest(adv); currentNode = DAL.rpg.currentNode(DAL.playtestState, adv); }

  var html = '<div class="playtest-layout u-fill-body device-'+(proj.previewProfile||'responsive')+(DAL.playtestStyle==='terminal'?' terminal-mode':'')+'">';
  html += '<div class="playtest-main">';
  html += '<div class="playtest-toolbar"><div class="playtest-toolbar-actions">'+
    ("<button class=\"btn sm\" data-action=\"pt-restart\">"+DAL.uiLabel("ui_Restart_6b983a8","Restart")+"</button>")+
    ("<button class=\"btn sm\" data-action=\"pt-stepback\">"+DAL.uiLabel("ui_Step_Back_1ddf073","Step Back")+"</button>")+
    ("<button class=\"btn sm\" data-action=\"pt-speedrun\">"+DAL.uiLabel("ui_Speed_run_451000c","Speed-run")+"</button>")+
    (DAL.previewProfileControl?DAL.previewProfileControl(proj):'')+
    '</div><div class="playtest-toolbar-settings">'+
      /* The story-wide answer to "what does an unmet choice look like?", set
         where the author can see the result immediately. */
      ("<select class=\"form-select\" style=\"width:auto;font-size:var(--ts-xs)\" data-adv-rule=\"lockedChoices\" title=\""+DAL.uiLabel("ui_What_readers_see_when_they_do_not_meet_a_c_3b5368f","What readers see when they do not meet a choice's requirements")+"\">")+
        '<option value="lock"'+(DAL.rpg.rules(adv).lockedChoices!=='hide'?' selected':'')+(">"+DAL.uiLabel("ui_Unmet_choices_show_locked_32757f5","Unmet choices: show locked")+"</option>")+
        '<option value="hide"'+(DAL.rpg.rules(adv).lockedChoices==='hide'?' selected':'')+(">"+DAL.uiLabel("ui_Unmet_choices_hide_03ea561","Unmet choices: hide")+"</option>")+
      '</select>'+
      '<button class="btn sm" data-action="pt-style">'+(DAL.playtestStyle==='book'?'Terminal':'Book Page')+'</button>'+
    '</div></div>';

  html += '<div class="playtest-passage-title" style="font-family:var(--font-display);font-size:var(--ts-lg);font-weight:700;margin-bottom:12px">'+DAL.escapeHtml(currentNode.title||'')+'</div>';
  if(currentNode.images && currentNode.images.length){
    currentNode.images.forEach(function(img){
      html += '<div class="playtest-scene-image"><img src="'+DAL.escapeHtml(DAL.imageSrc(proj,img))+'"></div>';
    });
  }
  html += '<div class="playtest-passage">'+DAL.escapeHtml(currentNode.text||'')+'</div>';

  // Choices, or the closing screen when there is nothing left to pick
  var choiceStates = DAL.rpg.choiceStates(currentNode, DAL.playtestState, adv);
  var openNow = choiceStates.filter(function(cs){ return !cs.hidden; }).length;
  if(DAL.playtestState.ended || !openNow){
    html += DAL.renderPlaytestEnd(adv, currentNode);
    html += DAL.renderPlaytestChanges(adv);
    html += DAL.renderPlaytestHistory(adv);
    html += '</div>';
    html += '<div class="playtest-inspector">' + DAL.renderPlaytestPanels(adv) + '</div></div>';
    return html;
  }
  html += '<div class="playtest-choices">';
  var shown = 0;
  choiceStates.forEach(function(cs){
    if(cs.hidden) return;
    shown++;
    if(cs.ok && !cs.broken){
      html += '<button class="playtest-choice" data-action="pt-choice" data-nid="'+DAL.escapeHtml(currentNode.id)+'" data-choice-idx="'+cs.index+'">'+DAL.escapeHtml(cs.choice.label||'Continue')+'</button>';
    } else {
      var why = cs.broken ? 'leads nowhere yet' : cs.unmet.join(cs.logic === 'any' ? ' or ' : ' and ');
      html += '<button class="playtest-choice disabled" disabled>'+DAL.escapeHtml(cs.choice.label||'Locked')+
        '<span class="playtest-choice-why">Needs: '+DAL.escapeHtml(why)+'</span></button>';
    }
  });
  if(!shown){
    html += ("<div style=\"color:var(--c-text-faint);font-size:var(--ts-sm)\">"+DAL.uiLabel("ui__End_of_this_path__47c51c8","— End of this path —")+"</div>");
  }
  html += '</div>';

  html += DAL.renderPlaytestChanges(adv);

  html += DAL.renderPlaytestHistory(adv);

  html += '</div>'; // end main

  html += '<div class="playtest-inspector">';
  html += DAL.renderPlaytestPanels(adv);
  html += '</div>'; // end inspector
  html += '</div>'; // end layout
  return html;
};

DAL.renderPlaytestHistory = function(adv){
  if(!DAL.playtestHistory || DAL.playtestHistory.length < 2) return '';
  var html = ("<div style=\"margin-top:16px;border-top:1px solid var(--c-divider);padding-top:8px\"><div style=\"font-size:var(--ts-xs);color:var(--c-text-faint);margin-bottom:4px\">"+DAL.uiLabel("ui_History__9ccfe93","History:")+"</div>");
  html += '<div style="display:flex;flex-wrap:wrap;gap:4px">';
  DAL.playtestHistory.forEach(function(nid, i){
    var n = (adv.nodes||[]).find(function(nn){ return nn.id === nid; });
    if(n) html += '<span style="font-size:var(--ts-xs);color:var(--c-text-muted)">'+(i+1)+'. '+DAL.escapeHtml(n.title||'Untitled')+'</span>'+(i < DAL.playtestHistory.length-1 ? ' \u2192 ' : '');
  });
  html += '</div></div>';
  return html;
};

DAL.renderPlaytestEnd = function(adv, currentNode){
  var st = DAL.playtestState;
  var ended = st.ended;
  var failure = ended && ended.kind === 'failure';
  var html = '<div class="playtest-end'+(failure ? ' failure' : '')+'">';
  if(ended){
    html += '<div class="playtest-end-kind">'+(failure ? 'Run over' : 'Ending reached')+'</div>';
    html += '<div class="playtest-end-title">'+DAL.escapeHtml(ended.label || (failure ? 'Run over' : 'The End'))+'</div>';
    if(ended.message) html += '<div class="playtest-end-note">'+DAL.escapeHtml(ended.message)+'</div>';
  } else {
    html += ("<div class=\"playtest-end-kind\">"+DAL.uiLabel("ui_Nowhere_to_go_246fd28","Nowhere to go")+"</div>");
    html += '<div class="playtest-end-title">'+DAL.escapeHtml(currentNode.title || 'This scene')+' has no way out</div>';
    html += ("<div class=\"playtest-end-note\">"+DAL.uiLabel("ui_Readers_who_arrive_here_are_stuck_Give_the_aefaf17","Readers who arrive here are stuck. Give the scene a choice, or mark it as an ending in the Story Graph.")+"</div>");
  }
  html += '<div class="playtest-end-stats">Scenes visited: '+Object.keys(st.visited||{}).length+' · Choices made: '+Math.max(0,st.step-1)+'</div>';
  html += '<div class="playtest-end-actions">'+
    ("<button class=\"btn primary sm\" data-action=\"pt-restart\">"+DAL.uiLabel("ui_Play_again_5ef30d2","Play again")+"</button>")+
    ("<button class=\"btn sm\" data-action=\"pt-stepback\">"+DAL.uiLabel("ui_Step_back_b863269","Step back")+"</button>")+
    '</div></div>';
  return html;
};

DAL.renderPlaytestPanels = function(adv){
  var st = DAL.playtestState;
  var prev = (DAL.playtestPast && DAL.playtestPast.length) ? DAL.playtestPast[DAL.playtestPast.length - 1] : null;
  var html = '';

  html += ("<h4>"+DAL.uiLabel("ui_Stats_b4a7365","Stats")+"</h4>");
  var rows = DAL.rpg.statRows(st, adv);
  if(!rows.length) html += ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_No_stats_defined_59d7d48","No stats defined")+"</div>");
  rows.forEach(function(row){
    var before = prev ? prev.stats[row.key] : undefined;
    var delta = '';
    if(row.type === 'number' && prev && before !== undefined && before !== row.value){
      var diff = DAL.rpg.num(row.value, 0) - DAL.rpg.num(before, 0);
      delta = '<span class="playtest-delta '+(diff > 0 ? 'up' : 'down')+'">'+(diff > 0 ? '+' : '')+diff+'</span>';
    }
    var shown = row.value === '' || row.value === undefined || row.value === null ? '—' : String(row.value);
    if(row.max !== null) shown += ' / ' + row.max;
    html += '<div class="playtest-stat"><span>'+DAL.escapeHtml(row.label)+'</span><span>'+delta+DAL.escapeHtml(shown)+'</span></div>';
    if(row.ratio !== null){
      html += '<div class="playtest-bar"><div class="playtest-bar-fill" style="width:'+Math.round(row.ratio * 100)+'%"></div></div>';
    }
  });

  html += ("<h4>"+DAL.uiLabel("ui_Traits_e0ab4ad","Traits")+"</h4>");
  var traits = DAL.rpg.traitRows(st, adv);
  var activeTraits = traits.filter(function(t){ return t.active; });
  if(!traits.length) html += ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_No_traits_defined_3a7c276","No traits defined")+"</div>");
  else if(!activeTraits.length) html += ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_None_set_yet_57c8e1d","None set yet")+"</div>");
  else activeTraits.forEach(function(t){
    html += '<div class="playtest-item"><span>'+DAL.escapeHtml(t.label)+'</span></div>';
  });

  html += ("<h4>"+DAL.uiLabel("ui_Inventory_758f487","Inventory")+"</h4>");
  var invRows = DAL.rpg.inventoryRows(st, adv);
  if(!invRows.length) html += ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_Empty_c6c094b","Empty")+"</div>");
  invRows.forEach(function(row){
    html += '<div class="playtest-item">';
    if(row.image) html += '<img src="'+DAL.escapeHtml(row.image)+'" class="playtest-item-thumb">';
    html += '<span>'+(row.symbol ? DAL.escapeHtml(row.symbol)+' ' : '')+DAL.escapeHtml(row.name)+(row.count > 1 ? ' ×'+row.count : '')+'</span>';
    if(row.slot){
      html += '<button class="btn sm playtest-equip" data-action="pt-equip" data-item="'+DAL.escapeHtml(row.key)+'">'+(row.equipped ? 'Put away' : 'Equip')+'</button>';
    }
    html += '</div>';
  });

  var equipped = DAL.rpg.equipRows(st, adv).filter(function(r){ return r.key; });
  var usesSlots = (adv.items||[]).some(function(it){ return it.slot && it.slot !== 'none'; });
  if(usesSlots){
    html += ("<h4>"+DAL.uiLabel("ui_Equipped_c4dc8a3","Equipped")+"</h4>");
    if(!equipped.length) html += ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_Nothing_equipped_9e9c1c7","Nothing equipped")+"</div>");
    equipped.forEach(function(r){
      html += '<div class="playtest-stat"><span>'+DAL.escapeHtml(r.slot.charAt(0).toUpperCase()+r.slot.slice(1))+'</span><span>'+DAL.escapeHtml(r.name)+'</span></div>';
    });
  }

  var flags = Object.keys(st.flags || {}).filter(function(k){ return st.flags[k]; });
  if(flags.length){
    html += ("<h4>"+DAL.uiLabel("ui_Flags_f38d995","Flags")+"</h4>");
    flags.sort().forEach(function(f){ html += '<div class="playtest-item"><span>'+DAL.escapeHtml(f)+'</span></div>'; });
  }

  html += ("<h4>"+DAL.uiLabel("ui_Current_Scene_0000d15","Current Scene")+"</h4>");
  var node = DAL.rpg.currentNode(st, adv);
  html += ("<div class=\"playtest-stat\"><span>"+DAL.uiLabel("linkScene","Scene")+"</span><span>")+DAL.escapeHtml(node ? (node.title||'Untitled') : '—')+'</span></div>';
  html += ("<div class=\"playtest-stat\"><span>"+DAL.uiLabel("ui_Step_8e6a6cc","Step")+"</span><span>")+st.step+'</span></div>';
  html += ("<div class=\"playtest-stat\"><span>"+DAL.uiLabel("ui_Times_here_3866f99","Times here")+"</span><span>")+DAL.rpg.visitCount(st, st.nodeId)+'</span></div>';
  return html;
};

DAL.renderPlaytestChanges = function(adv){
  var st = DAL.playtestState;
  var entries = (st.log || []).slice(-1);
  if(!entries.length) return '';
  var last = entries[0];
  var changes = (last.changes || []).filter(function(c){ return c && c.text; });
  if(!changes.length && !last.note) return '';
  var html = ("<div class=\"playtest-changes\"><div class=\"playtest-changes-head\">"+DAL.uiLabel("ui_What_just_changed_e661e05","What just changed")+"</div>");
  changes.forEach(function(c){
    html += '<div class="playtest-change '+(c.kind === 'up' ? 'up' : (c.kind === 'down' ? 'down' : ''))+'">'+DAL.escapeHtml(c.text)+'</div>';
  });
  if(last.note) html += '<div class="playtest-change">'+DAL.escapeHtml(last.note)+'</div>';
  html += '</div>';
  return html;
};

DAL.initPlaytest = function(adv){
  DAL.playtestState = DAL.rpg.newState(adv);
  DAL.playtestPast = [];
  /* Scene ids in visit order, kept for the history trail. */
  DAL.playtestHistory = DAL.playtestState.nodeId ? [DAL.playtestState.nodeId] : [];
};

DAL.playtestPush = function(){
  DAL.playtestPast = DAL.playtestPast || [];
  DAL.playtestPast.push(DAL.rpg.snapshot(DAL.playtestState));
  if(DAL.playtestPast.length > 60) DAL.playtestPast.shift();
};

DAL.checkConditions = function(conditions, adv){
  return DAL.rpg.testChoice({ conditions: conditions }, DAL.playtestState, adv).ok;
};

DAL.applyEffects = function(effects, adv){
  return DAL.rpg.applyEffects(effects, DAL.playtestState, adv);
};
DAL.renderRPGExport = function(proj){
  var adv = DAL.ensureAdventure(proj);
  var report = DAL.rpg.audit(adv);
  var html = ("<div class=\"u-measure\"><div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("tool_export-rpg","Export")+"</div></div>");
  html += ("<p class=\"export-intro\">"+DAL.uiLabel("ui_The_standalone_and_SugarCube_exports_carry_1e73ffe","The standalone and SugarCube exports carry the same RPG runtime — gear slots, stack limits, clamping, run endings and visit counts — and embed scene artwork, bound audio and narration so the file plays anywhere on its own.")+"</p>");
  if(report.problems || report.warnings){
    html += '<div class="card rpg-export-readiness warning"><strong>Release check: '+report.problems+' problem'+(report.problems===1?'':'s')+' and '+report.warnings+' warning'+(report.warnings===1?'':'s')+("</strong><p>"+DAL.uiLabel("ui_Exports_remain_available_for_testing_but_r_7d6e5b3","Exports remain available for testing, but readers may encounter missing or unreachable content.")+"</p><button class=\"btn sm\" data-action=\"sg-checkup\">"+DAL.uiLabel("ui_Review_story_checkup_e55424a","Review story checkup")+"</button></div>");
  } else {
    html += ("<div class=\"card rpg-export-readiness ready\"><strong>"+DAL.uiLabel("ui_Release_check_passed_20903e8","Release check passed")+"</strong><p>"+DAL.uiLabel("ui_No_broken_or_unreachable_story_paths_were__2d5f5b9","No broken or unreachable story paths were found.")+"</p></div>");
  }
  // Same registry the Export Project dialog uses, so the formats and wording match.
  html += DAL.renderExportGroups(proj);
  html += '</div>';
  return html;
};

/* Playable export
   The download runs the same engine the Playthrough tool runs: RPG.engineSource()
   serialises it verbatim, so a rule that works here works there. Only the
   presentation below is written twice, and it is deliberately plain — a single
   file with no dependencies that opens from a memory stick. */

/* Serialised into the exported file, so it must not reference anything from the
   app: only DATA and the RPG functions that ship beside it. */
DAL.exportedGameUI = function(){
  var state = RPG.newState(DATA);
  var past = [];

  /* Art and audio arrive as data URLs in DATA.assets, keyed by asset id. The app
     stores bytes in IndexedDB behind blob: URLs, and those do not survive leaving
     the origin that created them, so the export carries the bytes themselves. */
  var media = DATA.assets || {};
  var sound = { on: true, ambient: null, ambientId: null, effect: null, voice: null };
  var presented = null;

  function esc(t){
    return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  function imageSrc(img){
    if(!img) return '';
    return img.dataUrl || (img.assetId && media[img.assetId]) || img.src || '';
  }

  function stopVoice(){
    if(sound.voice){ try{ sound.voice.pause(); }catch(e){} sound.voice = null; }
    if(window.speechSynthesis){ try{ window.speechSynthesis.cancel(); }catch(e){} }
  }

  function stopAmbient(){
    if(sound.ambient){ try{ sound.ambient.pause(); }catch(e){} }
    sound.ambient = null; sound.ambientId = null;
  }

  function stopEffect(){
    if(sound.effect){ try{ sound.effect.pause(); }catch(e){} }
    sound.effect = null;
  }

  function narrate(node){
    if(!DATA.narrate || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    var text = node.narration || node.text || '';
    if(!text) return;
    var utter = new SpeechSynthesisUtterance(String(text).slice(0, 32000));
    utter.rate = DATA.ttsRate || 1;
    utter.pitch = DATA.ttsPitch == null ? 1 : DATA.ttsPitch;
    utter.volume = DATA.voiceVolume == null ? 1 : DATA.voiceVolume;
    window.speechSynthesis.speak(utter);
  }

  /* A bed that carries across scenes keeps playing rather than restarting, so a
     continuous track is not chopped up by every choice. */
  function present(node){
    if(!node) { stopAmbient(); stopEffect(); stopVoice(); return; }
    var audio = node.audio || {};
    var bed = audio.ambient ? media[audio.ambient] : '';
    if(!sound.on || !bed){
      stopAmbient();
    } else if(sound.ambientId !== audio.ambient){
      stopAmbient();
      sound.ambient = new Audio(bed);
      sound.ambient.loop = true;
      sound.ambient.volume = DATA.ambientVolume == null ? 0.4 : DATA.ambientVolume;
      sound.ambientId = audio.ambient;
      /* Autoplay is refused until the page has been interacted with. The next
         choice click starts it; that is not an error worth reporting. */
      sound.ambient.play().catch(function(){});
    }
    stopEffect();
    stopVoice();
    if(!sound.on) return;
    var effectClip = audio.sfx ? media[audio.sfx] : '';
    if(effectClip){
      var fx = new Audio(effectClip);
      fx.volume = DATA.effectVolume == null ? 0.8 : DATA.effectVolume;
      sound.effect = fx;
      fx.onended = function(){ if(sound.effect===fx) sound.effect=null; };
      fx.play().catch(function(){ sound.effect=null; });
    }
    var clip = audio.voice ? media[audio.voice] : '';
    if(clip){
      var el = new Audio(clip);
      el.volume = DATA.voiceVolume == null ? 1 : DATA.voiceVolume;
      sound.voice = el;
      el.play().catch(function(){ sound.voice = null; narrate(node); });
    } else {
      narrate(node);
    }
  }

  function panels(){
    var html = '<h4>Stats</h4>';
    RPG.statRows(state, DATA).forEach(function(row){
      var shown = row.value === '' || row.value == null ? '\u2014' : String(row.value);
      if(row.max !== null) shown += ' / ' + row.max;
      html += '<div class="row"><span>' + esc(row.label) + '</span><span>' + esc(shown) + '</span></div>';
      if(row.ratio !== null) html += '<div class="bar"><i style="width:' + Math.round(row.ratio * 100) + '%"></i></div>';
    });
    var traits = RPG.traitRows(state, DATA).filter(function(t){ return t.active; });
    if(traits.length){
      html += '<h4>Traits</h4>';
      traits.forEach(function(t){ html += '<div class="row"><span>' + esc(t.label) + '</span></div>'; });
    }
    var inv = RPG.inventoryRows(state, DATA);
    html += '<h4>Carrying</h4>';
    if(!inv.length) html += '<div class="faint">Nothing</div>';
    inv.forEach(function(row){
      html += '<div class="row"><span>' + esc(row.name) + (row.count > 1 ? ' \u00d7' + row.count : '') + '</span>';
      if(row.slot) html += '<button class="mini" data-equip="' + esc(row.key) + '">' + (row.equipped ? 'Put away' : 'Equip') + '</button>';
      html += '</div>';
    });
    var worn = RPG.equipRows(state, DATA).filter(function(r){ return r.key; });
    if(worn.length){
      html += '<h4>Equipped</h4>';
      worn.forEach(function(r){
        var slot = r.slot.charAt(0).toUpperCase() + r.slot.slice(1);
        html += '<div class="row"><span>' + esc(slot) + '</span><span>' + esc(r.name) + '</span></div>';
      });
    }
    return html;
  }

  function changes(){
    var last = (state.log || [])[state.log.length - 1];
    if(!last || !last.changes || !last.changes.length) return '';
    var html = '<div class="changes">';
    last.changes.forEach(function(c){
      if(c && c.text) html += '<div class="' + (c.kind === 'up' ? 'up' : (c.kind === 'down' ? 'down' : '')) + '">' + esc(c.text) + '</div>';
    });
    return html + '</div>';
  }

  function render(){
    var node = RPG.currentNode(state, DATA);
    var html = '<div class="main">';
    if(node){
      html += '<h1>' + esc(node.title || '') + '</h1>';
      (node.images || []).forEach(function(img){
        var src = imageSrc(img);
        if(src) html += '<img class="scene" src="' + esc(src) + '" alt="">';
      });
      html += '<div class="passage">' + esc(node.text || '').replace(/\n/g, '<br>') + '</div>';
    }
    var open = [];
    if(node && !state.ended){
      RPG.choiceStates(node, state, DATA).forEach(function(cs){
        if(cs.hidden) return;
        open.push(cs);
        if(cs.ok && !cs.broken){
          html += '<button class="choice" data-choice="' + cs.index + '">' + esc(cs.choice.label || 'Continue') + '</button>';
        } else {
          var why = cs.broken ? 'leads nowhere yet' : cs.unmet.join(cs.logic === 'any' ? ' or ' : ' and ');
          html += '<button class="choice locked" disabled>' + esc(cs.choice.label || 'Locked') + '<span>Needs: ' + esc(why) + '</span></button>';
        }
      });
    }
    if(state.ended || !open.length){
      var ended = state.ended;
      var failure = ended && ended.kind === 'failure';
      html += '<div class="end' + (failure ? ' failure' : '') + '">';
      html += '<div class="kind">' + (ended ? (failure ? 'Run over' : 'Ending reached') : 'The trail stops here') + '</div>';
      html += '<div class="title">' + esc(ended ? (ended.label || (failure ? 'Run over' : 'The End')) : (node ? node.title : 'The End')) + '</div>';
      if(ended && ended.message) html += '<div class="note">' + esc(ended.message) + '</div>';
      html += '<div class="faint">Scenes visited: ' + Object.keys(state.visited || {}).length + ' \u00b7 Choices made: ' + Math.max(0, state.step - 1) + '</div>';
      html += '<div class="acts"><button class="mini" data-restart="1">Play again</button>' +
        (past.length ? '<button class="mini" data-back="1">Step back</button>' : '') + '</div></div>';
    }
    html += changes();
    html += '</div><div class="side">';
    if(DATA.hasAudio || DATA.narrate){
      html += '<button class="mini sound" data-sound="1">' + (sound.on ? 'Sound on' : 'Sound off') + '</button>';
    }
    html += panels() + '</div>';
    document.getElementById('game').innerHTML = html;

    var id = node ? node.id : null;
    if(id !== presented){ presented = id; present(node); }
  }

  document.getElementById('game').addEventListener('click', function(e){
    var el = e.target;
    while(el && el !== document.body && !el.hasAttribute('data-choice') && !el.hasAttribute('data-equip') &&
      !el.hasAttribute('data-restart') && !el.hasAttribute('data-back') && !el.hasAttribute('data-sound')) el = el.parentNode;
    if(!el || el === document.body) return;
    if(el.hasAttribute('data-sound')){
      sound.on = !sound.on;
      if(!sound.on){ stopAmbient(); stopEffect(); stopVoice(); presented = null; render(); }
      else { presented = null; render(); }
      return;
    }
    if(el.hasAttribute('data-restart')){ state = RPG.newState(DATA); past = []; presented = null; render(); return; }
    if(el.hasAttribute('data-back')){ if(past.length) state = past.pop(); presented = null; render(); return; }
    past.push(RPG.snapshot(state));
    if(past.length > 60) past.shift();
    var done = el.hasAttribute('data-equip')
      ? RPG.toggleEquip(state, DATA, el.getAttribute('data-equip'))
      : RPG.choose(state, DATA, parseInt(el.getAttribute('data-choice'), 10));
    if(!done) past.pop();
    render();
  });

  render();
};

DAL.exportedGameCSS = function(){
  /* The exported page is its own document with no design tokens to inherit, so
     its palette lives here and nowhere else. */
  return 'html{background:#14121c}' +
    'body{font-family:Georgia,"Iowan Old Style",serif;background:#14121c;color:#e8e4de;margin:0;padding:24px;line-height:1.7;display:flex;gap:24px;justify-content:center;flex-wrap:wrap}' +
    '#game{display:flex;gap:24px;flex-wrap:wrap;max-width:900px;width:100%}' +
    '.main{flex:1 1 420px;min-width:0}.side{flex:0 0 220px}' +
    'h1{font-size:24px;margin:0 0 12px}' +
    'h4{font-size:11px;letter-spacing:.5px;text-transform:uppercase;color:#8d8698;margin:16px 0 4px}' +
    '.passage{font-size:18px;margin-bottom:20px;white-space:pre-wrap}' +
    'img.scene{max-width:100%;border-radius:8px;margin-bottom:12px;display:block}' +
    '.choice{display:block;width:100%;text-align:left;font:inherit;font-size:16px;padding:12px 16px;min-height:44px;background:#1e1b2b;border:1px solid #322c45;border-radius:8px;color:inherit;margin-bottom:8px;cursor:pointer}' +
    '.choice:hover{background:#282338}' +
    '.choice.locked{opacity:.55;cursor:default}' +
    '.choice.locked span{display:block;font-size:12px;font-style:italic;color:#8d8698;margin-top:2px}' +
    '.row{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px;padding:2px 0}' +
    '.bar{height:4px;background:#241f33;border-radius:3px;overflow:hidden;margin:1px 0 6px}.bar i{display:block;height:100%;background:#c9a24b}' +
    '.faint{font-size:12px;color:#8d8698}' +
    '.mini{font:inherit;font-size:12px;padding:6px 10px;min-height:32px;background:#241f33;border:1px solid #322c45;border-radius:6px;color:inherit;cursor:pointer}' +
    '.changes{margin-top:16px;border-top:1px solid #2a2437;padding-top:8px;font-size:12px;color:#8d8698}' +
    '.changes .up{color:#8fbf6b}.changes .down{color:#d98a8a}' +
    '.end{border:1px solid #322c45;border-left:3px solid #c9a24b;border-radius:8px;padding:16px;background:#1a1726}' +
    '.end.failure{border-left-color:#d98a8a}' +
    '.end .kind{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#8d8698}' +
    '.end .title{font-size:20px;margin:4px 0}' +
    '.end .note{font-size:14px;color:#b3adbd}' +
    '.acts{display:flex;gap:8px;margin-top:12px}' +
    '.mini.sound{width:100%;margin-bottom:10px}' +
    '@media (max-width:640px){body{padding:16px}.side{flex:1 1 100%}.choice{font-size:16px}}';
};

DAL.scriptSafeJSON = function(value){
  return JSON.stringify(value).replace(/[<\u2028\u2029]/g, function(char){
    return char === '<' ? '\\u003c' : char === '\u2028' ? '\\u2028' : '\\u2029';
  });
};

/* Twine export
   SugarCube can express stats, traits, items and gated links, so those carry
   over. What cannot: gear slots, stack limits, min/max clamping, run-ending
   rules and visit counts. Rather than silently dropping them, the export writes
   what it kept and lists what it did not in a note passage. */
/* One passage name per scene, decided up front: links have to agree with the
   passage headings, the opening scene must be called Start, and two scenes with
   the same title cannot share a name. */
DAL.tweeNames = function(adv){
  var startId = adv.startNodeId || ((adv.nodes || [])[0] || {}).id;
  var used = {}, map = {};
  (adv.nodes || []).forEach(function(node){
    var name;
    if(node.id === startId){
      name = 'Start';
    } else {
      /* Passage names cannot carry the link and macro punctuation SugarCube uses. */
      name = String(node.title || node.id).replace(/[\[\]\{\}\|\$<>]/g, ' ').replace(/\s+/g, ' ').trim() || node.id;
      if(name === 'Start' || name === 'StoryInit' || name === 'StoryTitle' || name === 'StoryData') name = name + ' scene';
      if(used[name]){ var n = 2; while(used[name + ' ' + n]) n++; name = name + ' ' + n; }
    }
    used[name] = true;
    map[node.id] = name;
  });
  return map;
};

DAL.tweeCondition = function(cond, adv){
  var t = cond.type || 'stat';
  if(t === 'stat'){
    var op = cond.op === '==' ? 'is' : cond.op === '!=' ? 'isnot' : (cond.op || '>=');
    return '$' + cond.key + ' ' + op + ' ' + (DAL.rpg.num(cond.value, 0));
  }
  if(t === 'trait') return (cond.op === 'inactive' ? 'not ' : '') + '$trait_' + cond.key;
  if(t === 'flag') return (cond.op === 'unset' ? 'not ' : '') + '$flag_' + cond.key;
  if(t === 'item'){
    var key = DAL.rpg.itemKey(adv, cond.key) || cond.key;
    var have = '($item_' + key + ' ? $item_' + key + ' : 0)';
    if(cond.op === '!has') return have + ' lte 0';
    if(cond.op === 'count') return have + ' gte ' + DAL.rpg.num(cond.value, 1);
    if(cond.op === 'countLte') return have + ' lte ' + DAL.rpg.num(cond.value, 1);
    return have + ' gt 0';
  }
  return null;
};

DAL.tweeEffect = function(eff, adv){
  var t = eff.type || 'stat';
  if(t === 'stat'){
    if(eff.op === 'set') return '<<set $' + eff.key + ' to ' + JSON.stringify(eff.value) + '>>';
    var sign = eff.op === 'subtract' ? '-' : '+';
    return '<<set $' + eff.key + ' to $' + eff.key + ' ' + sign + ' ' + DAL.rpg.num(eff.value, 0) + '>>';
  }
  if(t === 'trait'){
    if(eff.op === 'toggle') return '<<set $trait_' + eff.key + ' to not $trait_' + eff.key + '>>';
    if(eff.op === 'remove') return '<<set $trait_' + eff.key + ' to false>>';
    if(eff.op === 'set') return '<<set $trait_' + eff.key + ' to ' + (String(eff.value) === 'true') + '>>';
    return '<<set $trait_' + eff.key + ' to true>>';
  }
  if(t === 'flag') return '<<set $flag_' + eff.key + ' to ' + (eff.op === 'clear' ? 'false' : 'true') + '>>';
  if(t === 'inventory'){
    var key = DAL.rpg.itemKey(adv, eff.key) || eff.key;
    var qty = Math.max(1, DAL.rpg.num(eff.value, 1));
    return '<<set $item_' + key + ' to Math.max(0, $item_' + key + (eff.op === 'remove' ? ' - ' : ' + ') + qty + ')>>';
  }
  return null;
};

DAL.TWEE_GAPS = {
  equipped: 'requirements about which item is worn',
  slot: 'requirements about whether a gear slot is filled',
  visited: 'requirements about scenes already visited'
};

DAL.exportTwee = function(proj){
  var adv = DAL.ensureAdventure(proj);
  var skipped = [];
  var lines = [':: StoryTitle', proj.name || 'Adventure', '',
    ':: StoryData', '{"format":"SugarCube","format-version":"2.36.1"}', ''];

  /* StoryInit holds the starting values, so Twine begins where the adventure
     begins rather than with every variable undefined. */
  var init = [];
  (adv.stats || []).forEach(function(s){
    init.push('<<set $' + s.key + ' to ' + JSON.stringify(DAL.rpg.statStart(s)) + '>>');
    if(DAL.rpg.hasLimit(s.min) || DAL.rpg.hasLimit(s.max)) skipped.push('the limits on ' + (s.label || s.key));
  });
  (adv.traits || []).forEach(function(t){ init.push('<<set $trait_' + t.key + ' to ' + (t.defaultActive === true) + '>>'); });
  (adv.items || []).forEach(function(it){
    init.push('<<set $item_' + it.id + ' to 0>>');
    if(it.slot && it.slot !== 'none') skipped.push('the gear slot on ' + (it.name || it.id));
    if(it.stackable && DAL.rpg.num(it.maxStack, 0) > 1) skipped.push('the stack limit on ' + (it.name || it.id));
  });
  DAL.rpg.flagKeys(adv).forEach(function(f){ init.push('<<set $flag_' + f + ' to false>>'); });
  if(init.length) lines.push(':: StoryInit', init.join('\n'), '');

  var startId = adv.startNodeId || ((adv.nodes || [])[0] || {}).id;
  var names = DAL.tweeNames(adv);
  function passage(id){ return names[id] || id; }
  var order = (adv.nodes || []).slice().sort(function(a, b){
    return a.id === startId ? -1 : b.id === startId ? 1 : 0;
  });

  order.forEach(function(node){
    var name = passage(node.id);
    var body = [];
    (node.entryEffects || []).forEach(function(eff){
      var line = DAL.tweeEffect(eff, adv);
      if(line) body.push(line);
      else if(eff.type === 'goto' && eff.key) body.push('<<goto "' + passage(eff.key) + '">>');
      else if(eff.type === 'end') skipped.push('an end-the-story change in ' + (node.title || node.id));
      else if(eff.type === 'equip') skipped.push('equipment changes in ' + (node.title || node.id));
    });
    if(node.text) body.push(node.text);
    (node.choices || []).forEach(function(ch){
      if(!ch.targetNodeId) return;
      var target = passage(ch.targetNodeId);
      var link = '[[' + String(ch.label || 'Continue').replace(/[\[\]\|]/g, ' ') + '->' + target + ']]';
      var setters = [];
      (ch.effects || []).forEach(function(eff){
        var line = DAL.tweeEffect(eff, adv);
        if(line) setters.push(line);
        else if(eff.type === 'equip') skipped.push('equipment changes in ' + (node.title || node.id));
        else if(eff.type === 'end') skipped.push('an end-the-story change in ' + (node.title || node.id));
      });
      var tests = [];
      (ch.conditions || []).forEach(function(cond){
        var test = DAL.tweeCondition(cond, adv);
        if(test) tests.push('(' + test + ')');
        else skipped.push(DAL.TWEE_GAPS[cond.type] || ('a ' + (cond.type || 'stat') + ' requirement'));
      });
      var row = link + (setters.length ? setters.join('') : '');
      if(tests.length){
        var joiner = ch.condLogic === 'any' ? ' or ' : ' and ';
        body.push('<<if ' + tests.join(joiner) + '>>' + row + '<</if>>');
      } else {
        body.push(row);
      }
    });
    if(node.kind === 'ending') body.push("''" + String(node.endingLabel || node.title || 'The End').replace(/'/g, '') + "''");
    lines.push(':: ' + name, body.join('\n'), '');
  });

  (DAL.rpg.rules(adv).failures || []).forEach(function(r){
    if(r.statKey) skipped.push('the run-ending rule on ' + DAL.rpg.statLabel(adv, r.statKey));
  });
  var unique = [];
  skipped.forEach(function(s){ if(unique.indexOf(s) === -1) unique.push(s); });
  lines.push(':: Not Carried Over [nobr]',
    unique.length
      ? 'Twine plays this story with stats, traits, items and gated links intact. These parts of the original did not survive the trip and need rebuilding by hand:\n' +
        unique.map(function(s){ return '* ' + s; }).join('\n')
      : 'Everything in this story is expressible in SugarCube, so nothing was left behind.',
    '');
  return lines.join('\n');
};

/* Place new scenes near the visible canvas centre without overlap. */
DAL.nodeSpawnPoint = function(proj, adv){
  var NODE_W = 180, NODE_H = 90;
  var c = document.getElementById('canvasContainer');
  var zoom = (DAL.canvasView ? DAL.canvasView(proj).zoom : 1) || 1;
  var x, y;
  if(c && c.clientWidth){
    x = (c.scrollLeft + c.clientWidth / 2) / zoom - NODE_W / 2;
    y = (c.scrollTop + c.clientHeight / 2) / zoom - NODE_H / 2;
  } else {
    x = 300; y = 200;
  }
  // Keep the scene inside the stage even when the viewport is centred near an edge.
  var inner = document.getElementById('canvasInner');
  var maxX = (inner ? inner.offsetWidth / zoom : 2600) - NODE_W;
  var maxY = (inner ? inner.offsetHeight / zoom : 1700) - NODE_H;
  x = Math.max(20, Math.min(Math.round(x), Math.round(maxX)));
  y = Math.max(20, Math.min(Math.round(y), Math.round(maxY)));
  // Nudge diagonally until the slot is free, so scenes never stack invisibly.
  var taken = function(px, py){
    return (adv.nodes || []).some(function(n){
      return Math.abs((n.x || 0) - px) < 240 && Math.abs((n.y || 0) - py) < 140;
    });
  };
  var guard = 0;
  while(taken(x, y) && guard++ < 60){ x += 260; if(x > 2260){ x = 180 + (guard % 3) * 24; y += 170; } }
  return { x: x, y: y };
};
DAL.handleAdventureClick = function(action, el, e){
  if(['sg-add-node','sg-delete-sel','sg-delete-node','sg-set-start','sg-add-effect','sg-delete-effect','sg-add-choice','sg-delete-choice','sg-add-cond','sg-delete-cond','sg-add-choice-effect'].indexOf(action) >= 0) DAL.pushHistory();
  if(action === 'sg-add-node'){
    var proj = DAL.state.projects[DAL.currentProjectId];
    var adv = DAL.ensureAdventure(proj);
    var spawn = DAL.nodeSpawnPoint(proj, adv);
    var node = { id: DAL.uid('node'), title: 'New Node', text: '', x: spawn.x, y: spawn.y, entryEffects: [], choices: [] };
    adv.nodes.push(node);
    if(!adv.startNodeId) adv.startNodeId = node.id;
    DAL.selectedNodeId = node.id;
    if(DAL.select) DAL.select('rpg-node', node.id);
    proj.updatedAt = Date.now();
    DAL.saveState(); DAL.render();
    return;
  }

  if(action === 'sg-select'){
    if(DAL.connectMode){
      if(!DAL.connectFromNodeId){
        DAL.connectFromNodeId = el.getAttribute('data-nid');
        DAL.toast((DAL.i18n?DAL.i18n.text("ui_Now_select_the_destination_scene_28141ae","Now select the destination scene"):"Now select the destination scene"),'info');
        DAL.render();
      } else if(DAL.connectFromNodeId === el.getAttribute('data-nid')){
        DAL.toast((DAL.i18n?DAL.i18n.text("ui_Select_a_different_destination_scene_de0381c","Select a different destination scene"):"Select a different destination scene"),'info');
      } else {
        var proj2 = DAL.state.projects[DAL.currentProjectId];
        var adv2 = DAL.ensureAdventure(proj2);
        var fromNode = adv2.nodes.find(function(n){ return n.id === DAL.connectFromNodeId; });
        if(fromNode){
          DAL.pushHistory();
          fromNode.choices = fromNode.choices || [];
          fromNode.choices.push({ id: DAL.uid('choice'), label: 'Continue', targetNodeId: el.getAttribute('data-nid'), conditions: [], effects: [] });
        }
        DAL.connectMode = false;
        DAL.connectFromNodeId = null;
        DAL.selectedNodeId = el.getAttribute('data-nid');
        DAL.toast((DAL.i18n?DAL.i18n.text("ui_Scenes_connected_157d2e9","Scenes connected"):"Scenes connected"),'success');
        DAL.saveState(); DAL.render();
      }
    } else {
      DAL.selectedNodeId = el.getAttribute('data-nid');
      DAL.render();
    }
    return;
  }

  if(action === 'sg-connect'){
    DAL.connectMode = !DAL.connectMode;
    if(DAL.connectMode){ DAL.connectFromNodeId=DAL.selectedNodeId; DAL.selectedNodeId=null; }
    else DAL.connectFromNodeId=null;
    DAL.toast(DAL.connectMode ? (DAL.connectFromNodeId ? 'Select the destination scene' : 'Select the source scene') : 'Connection cancelled','info');
    DAL.render();
    return;
  }

  if(action === 'sg-delete-sel'){
    var proj3 = DAL.state.projects[DAL.currentProjectId];
    var adv3 = DAL.ensureAdventure(proj3);
    if(DAL.selectedNodeId){
      var deletedNodeId = DAL.selectedNodeId;
      adv3.nodes = adv3.nodes.filter(function(n){ return n.id !== DAL.selectedNodeId; });
      adv3.nodes.forEach(function(n){
        n.choices = (n.choices||[]).filter(function(ch){ return ch.targetNodeId !== DAL.selectedNodeId; });
      });
      if(adv3.startNodeId === DAL.selectedNodeId) adv3.startNodeId = adv3.nodes[0] ? adv3.nodes[0].id : null;
      if(DAL.connectFromNodeId === deletedNodeId){ DAL.connectFromNodeId = null; DAL.connectMode = false; }
      DAL.selectedNodeId = null;
      proj3.updatedAt = Date.now();
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-close-detail'){
    DAL.selectedNodeId = null;
    DAL.render();
    return;
  }

  if(action === 'sg-delete-node'){
    var proj4 = DAL.state.projects[DAL.currentProjectId];
    var adv4 = DAL.ensureAdventure(proj4);
    var nid = el.getAttribute('data-nid');
    adv4.nodes = adv4.nodes.filter(function(n){ return n.id !== nid; });
    adv4.nodes.forEach(function(n){ n.choices = (n.choices||[]).filter(function(ch){ return ch.targetNodeId !== nid; }); });
    if(adv4.startNodeId === nid) adv4.startNodeId = adv4.nodes[0] ? adv4.nodes[0].id : null;
    if(DAL.connectFromNodeId === nid){ DAL.connectFromNodeId = null; DAL.connectMode = false; }
    DAL.selectedNodeId = null;
    proj4.updatedAt = Date.now();
    DAL.saveState(); DAL.render();
    return;
  }

  if(action === 'sg-set-start'){
    var proj5 = DAL.state.projects[DAL.currentProjectId];
    var adv5 = DAL.ensureAdventure(proj5);
    adv5.startNodeId = el.checked ? el.getAttribute('data-nid') : null;
    DAL.saveState();
    return;
  }

  if(action === 'sg-add-effect'){
    var proj6 = DAL.state.projects[DAL.currentProjectId];
    var adv6 = DAL.ensureAdventure(proj6);
    var node6 = adv6.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node6){
      var effType = el.getAttribute('data-effect-type');
      if(effType === 'entry'){
        node6.entryEffects = node6.entryEffects || [];
        node6.entryEffects.push(DAL.effectDefaults('stat'));
      } else {
        var chIdx = parseInt(el.getAttribute('data-choice-idx'));
        node6.choices[chIdx].effects = node6.choices[chIdx].effects || [];
        node6.choices[chIdx].effects.push(DAL.effectDefaults('stat'));
      }
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-delete-effect'){
    var proj7 = DAL.state.projects[DAL.currentProjectId];
    var adv7 = DAL.ensureAdventure(proj7);
    var node7 = adv7.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    var effType = el.getAttribute('data-eff-type');
    var effIdx = parseInt(el.getAttribute('data-idx'));
    if(node7){
      if(effType === 'entry'){
        node7.entryEffects.splice(effIdx, 1);
      } else {
        var chIdx2 = parseInt(el.getAttribute('data-choice-idx'));
        node7.choices[chIdx2].effects.splice(effIdx, 1);
      }
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-add-choice'){
    var proj8 = DAL.state.projects[DAL.currentProjectId];
    var adv8 = DAL.ensureAdventure(proj8);
    var node8 = adv8.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node8){
      node8.choices = node8.choices || [];
      node8.choices.push({ id: DAL.uid('choice'), label: 'New Choice', targetNodeId: '', conditions: [], effects: [] });
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-delete-choice'){
    var proj9 = DAL.state.projects[DAL.currentProjectId];
    var adv9 = DAL.ensureAdventure(proj9);
    var node9 = adv9.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node9){
      var chIdx3 = parseInt(el.getAttribute('data-choice-idx'));
      node9.choices.splice(chIdx3, 1);
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-add-cond'){
    var proj10 = DAL.state.projects[DAL.currentProjectId];
    var adv10 = DAL.ensureAdventure(proj10);
    var node10 = adv10.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node10){
      var chIdx4 = parseInt(el.getAttribute('data-choice-idx'));
      node10.choices[chIdx4].conditions = node10.choices[chIdx4].conditions || [];
      node10.choices[chIdx4].conditions.push(DAL.conditionDefaults('stat'));
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-delete-cond'){
    var proj11 = DAL.state.projects[DAL.currentProjectId];
    var adv11 = DAL.ensureAdventure(proj11);
    var node11 = adv11.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node11){
      var chIdx5 = parseInt(el.getAttribute('data-choice-idx'));
      var condIdx = parseInt(el.getAttribute('data-cond-idx'));
      node11.choices[chIdx5].conditions.splice(condIdx, 1);
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-add-choice-effect'){
    var proj12 = DAL.state.projects[DAL.currentProjectId];
    var adv12 = DAL.ensureAdventure(proj12);
    var node12 = adv12.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    if(node12){
      var chIdx6 = parseInt(el.getAttribute('data-choice-idx'));
      node12.choices[chIdx6].effects = node12.choices[chIdx6].effects || [];
      node12.choices[chIdx6].effects.push(DAL.effectDefaults('stat'));
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'sg-checkup'){
    DAL.openCheckup();
    return;
  }
  if(action === 'checkup-goto'){
    DAL.closeModal();
    DAL.selectedNodeId = el.getAttribute('data-nid');
    DAL.render();
    return;
  }
  if(action === 'sg-add-failure'){
    var projF = DAL.state.projects[DAL.currentProjectId];
    var advF = DAL.ensureAdventure(projF);
    var firstNum = (advF.stats||[]).filter(function(s){ return (s.type||'number') === 'number'; })[0];
    advF.rules.failures.push({ id: DAL.uid(), statKey: firstNum ? firstNum.key : '', op: '<=', value: 0, label: '', message: '' });
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-delete-failure'){
    var projF2 = DAL.state.projects[DAL.currentProjectId];
    var advF2 = DAL.ensureAdventure(projF2);
    advF2.rules.failures.splice(parseInt(el.getAttribute('data-idx')), 1);
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-add-stat'){
    var proj13 = DAL.state.projects[DAL.currentProjectId];
    var adv13 = DAL.ensureAdventure(proj13);
    adv13.stats = adv13.stats || [];
    adv13.stats.push({ id: DAL.uid('stat'), key: 'newstat', label: 'New Stat', type: 'number', default: 0, min: '', max: '' });
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-delete-stat'){
    var proj14 = DAL.state.projects[DAL.currentProjectId];
    var adv14 = DAL.ensureAdventure(proj14);
    adv14.stats.splice(parseInt(el.getAttribute('data-idx')), 1);
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-add-flag'){
    var projF = DAL.state.projects[DAL.currentProjectId];
    var advF = DAL.ensureAdventure(projF);
    var n = 1;
    while(DAL.rpg.flagDef(advF, 'flag' + n)) n++;
    advF.flags.push({ id: DAL.uid('flag'), key: 'flag' + n, label: '', 'default': false });
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-delete-flag'){
    var projFd = DAL.state.projects[DAL.currentProjectId];
    var advFd = DAL.ensureAdventure(projFd);
    var goneF = advFd.flags[parseInt(el.getAttribute('data-idx'))];
    /* Preserve effects and conditions that still reference this flag. */
    var stillUsed = goneF ? DAL.rpg.flagWriters(advFd, goneF.key).length + DAL.rpg.flagReaders(advFd, goneF.key).length : 0;
    advFd.flags.splice(parseInt(el.getAttribute('data-idx')), 1);
    if(stillUsed) DAL.toast('Declaration removed. "'+goneF.key+'" is still used in '+stillUsed+' place'+(stillUsed===1?'':'s')+'.', 'info');
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-adopt-flag'){
    var projFa = DAL.state.projects[DAL.currentProjectId];
    var advFa = DAL.ensureAdventure(projFa);
    var keyFa = el.getAttribute('data-key');
    if(keyFa && !DAL.rpg.flagDef(advFa, keyFa)){
      advFa.flags.push({ id: DAL.uid('flag'), key: keyFa, label: '', 'default': false });
      DAL.saveState(); DAL.render();
    }
    return;
  }
  if(action === 'sg-add-trait'){
    var proj15 = DAL.state.projects[DAL.currentProjectId];
    var adv15 = DAL.ensureAdventure(proj15);
    adv15.traits = adv15.traits || [];
    adv15.traits.push({ id: DAL.uid('trait'), key: 'newtrait', label: 'New Trait', description: '', defaultActive: false });
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-delete-trait'){
    var proj16 = DAL.state.projects[DAL.currentProjectId];
    var adv16 = DAL.ensureAdventure(proj16);
    adv16.traits.splice(parseInt(el.getAttribute('data-idx')), 1);
    DAL.saveState(); DAL.render();
    return;
  }

  if(action === 'sg-add-item'){
    var proj17 = DAL.state.projects[DAL.currentProjectId];
    var adv17 = DAL.ensureAdventure(proj17);
    adv17.items = adv17.items || [];
    adv17.items.push({ id: DAL.uid('item'), name: 'New Item', description: '', stackable: false, maxStack: 1, slot: 'none', symbol: '', imageDataUrl: '' });
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'sg-delete-item'){
    var proj18 = DAL.state.projects[DAL.currentProjectId];
    var adv18 = DAL.ensureAdventure(proj18);
    adv18.items.splice(parseInt(el.getAttribute('data-idx')), 1);
    DAL.saveState(); DAL.render();
    return;
  }
  if(action === 'upload-item-image'){
    DAL._uploadItemIdx = el.getAttribute('data-idx');
    document.getElementById('itemImageInput').click();
    return;
  }
  if(action === 'remove-item-image'){
    var projItemRm = DAL.state.projects[DAL.currentProjectId];
    var advItemRm = DAL.ensureAdventure(projItemRm);
    var itemIdxRm = parseInt(el.getAttribute('data-idx'));
    if(advItemRm.items && advItemRm.items[itemIdxRm]){
      advItemRm.items[itemIdxRm].imageDataUrl = '';
      DAL.saveState(); DAL.render();
    }
    return;
  }
  if(action === 'upload-scene-image'){
    DAL._uploadSceneNodeId = el.getAttribute('data-nid');
    document.getElementById('sceneImageInput').click();
    return;
  }
  if(action === 'remove-scene-image'){
    var projSceneRm = DAL.state.projects[DAL.currentProjectId];
    var advSceneRm = DAL.ensureAdventure(projSceneRm);
    var nodeSceneRm = advSceneRm.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    var sceneImgIdx = parseInt(el.getAttribute('data-img-idx'));
    if(nodeSceneRm && nodeSceneRm.images){
      nodeSceneRm.images.splice(sceneImgIdx, 1);
      DAL.saveState(); DAL.render();
    }
    return;
  }

  if(action === 'pt-restart'){
    var proj19 = DAL.state.projects[DAL.currentProjectId];
    var adv19 = DAL.ensureAdventure(proj19);
    DAL.initPlaytest(adv19);
    DAL.render();
    return;
  }
  if(action === 'pt-stepback'){
    if(DAL.playtestPast && DAL.playtestPast.length){
      DAL.playtestState = DAL.playtestPast.pop();
      if(DAL.playtestHistory && DAL.playtestHistory.length > 1) DAL.playtestHistory.pop();
      DAL.render();
    } else {
      DAL.toast((DAL.i18n?DAL.i18n.text("ui_Nothing_to_step_back_to_5ce9b76","Nothing to step back to"):"Nothing to step back to"),'warning');
    }
    return;
  }
  if(action === 'pt-speedrun'){
    var proj20 = DAL.state.projects[DAL.currentProjectId];
    var adv20 = DAL.ensureAdventure(proj20);
    var html = '<div class="form-group"><label class="form-label">Jump to node</label><select class="form-select" id="speedrunSelect">';
    adv20.nodes.forEach(function(n){ html += '<option value="'+DAL.escapeHtml(n.id)+'">'+DAL.escapeHtml(n.title||'Untitled')+'</option>'; });
    html += '</select></div>';
    DAL.modal((DAL.i18n?DAL.i18n.text("ui_Speed_run_Jump_to_Node_d7fbbb7","Speed-run: Jump to Node"):"Speed-run: Jump to Node"), html, { footer: '<button class="btn" data-action="close-modal">Cancel</button><button class="btn primary" data-action="pt-speedrun-go">Jump</button>' });
    return;
  }
  if(action === 'pt-speedrun-go'){
    var proj21 = DAL.state.projects[DAL.currentProjectId];
    var adv21 = DAL.ensureAdventure(proj21);
    var targetId = document.getElementById('speedrunSelect').value;
    DAL.playtestPush();
    DAL.playtestState.ended = null;
    DAL.rpg.enter(DAL.playtestState, adv21, targetId, 'Jumped here');
    DAL.playtestHistory.push(DAL.playtestState.nodeId);
    DAL.closeModal(); DAL.render();
    return;
  }
  if(action === 'pt-equip'){
    var projEq = DAL.state.projects[DAL.currentProjectId];
    var advEq = DAL.ensureAdventure(projEq);
    DAL.playtestPush();
    var moved = DAL.rpg.toggleEquip(DAL.playtestState, advEq, el.getAttribute('data-item'));
    if(!moved){
      DAL.playtestPast.pop();
      DAL.toast((DAL.i18n?DAL.i18n.text("ui_That_item_cannot_be_equipped_93b821f","That item cannot be equipped"):"That item cannot be equipped"),'warning');
    }
    DAL.render();
    return;
  }
  if(action === 'pt-style'){
    DAL.playtestStyle = DAL.playtestStyle === 'book' ? 'terminal' : 'book';
    DAL.render();
    return;
  }
  if(action === 'pt-choice'){
    var proj22 = DAL.state.projects[DAL.currentProjectId];
    var adv22 = DAL.ensureAdventure(proj22);
    DAL.playtestPush();
    var entry = DAL.rpg.choose(DAL.playtestState, adv22, parseInt(el.getAttribute('data-choice-idx')));
    if(!entry){
      /* The engine refused: the choice is not actually available. */
      DAL.playtestPast.pop();
      DAL.toast((DAL.i18n?DAL.i18n.text("ui_That_choice_is_not_available_right_now_71c00b7","That choice is not available right now"):"That choice is not available right now"),'warning');
      return;
    }
    DAL.playtestHistory.push(DAL.playtestState.nodeId);
    DAL.render();
    return;
  }

  if(action === 'export-twee'){
    var proj23 = DAL.exportTarget(el);
    if(!proj23) return;
    DAL.toast((DAL.i18n?DAL.i18n.text("ui_Packing_artwork_and_audio__dc0bdb5","Packing artwork and audio…"):"Packing artwork and audio…"));
    DAL.exportTwee(proj23).then(async function(out){
      if(await DAL.download(DAL.sanitizeFilename(proj23.name)+'.twee', out.content, 'text/plain'))DAL.reportExport(out, 'Twine source export completed');
    }).catch(function(err){ DAL.toast('Twine export failed: '+(err && err.message ? err.message : 'unknown error'), 'error'); });
    return;
  }
  if(action === 'export-playable-html'){
    var proj24 = DAL.exportTarget(el);
    if(!proj24) return;
    DAL.toast((DAL.i18n?DAL.i18n.text("ui_Packing_artwork_and_audio__dc0bdb5","Packing artwork and audio…"):"Packing artwork and audio…"));
    DAL.exportPlayableHTML(proj24).then(async function(out){
      if(await DAL.download(DAL.sanitizeFilename(proj24.name)+'-game.html', out.content, 'text/html'))DAL.reportExport(out, 'Playable adventure HTML export completed');
    }).catch(function(err){ DAL.toast('Export failed: '+(err && err.message ? err.message : 'unknown error'), 'error'); });
    return;
  }
  if(action === 'export-node-text'){
    var proj25 = DAL.exportTarget(el);
    if(!proj25) return;
    var adv25 = DAL.ensureAdventure(proj25);
    var nodeId = DAL.exportSelectValue('exportNodeSelect');
    var node25 = adv25.nodes.find(function(n){ return n.id === nodeId; });
    if(node25) DAL.download(DAL.sanitizeFilename(node25.title||'node')+'.txt', node25.text||'', 'text/plain');
    DAL.toast((DAL.i18n?DAL.i18n.text("ui_Selected_scene_TXT_downloaded__51926f5","Selected scene TXT downloaded."):"Selected scene TXT downloaded."),'success');
    return;
  }
};
document.addEventListener('input', function(e){
  var el = e.target;
  DAL.captureAdventureEdit(el);
  if(el.id === 'nodeTitle' || el.id === 'nodeText'){
    var proj = DAL.state.projects[DAL.currentProjectId];
    if(!proj) return;
    var adv = DAL.ensureAdventure(proj);
    var node = adv.nodes.find(function(n){ return n.id === DAL.selectedNodeId; });
    if(node){
      if(el.id === 'nodeTitle') node.title = el.value;
      else node.text = el.value;
      proj.updatedAt = Date.now();
      DAL.saveState();
    }
    return;
  }
  if(el.hasAttribute('data-failure-field')){
    DAL.applyFailureField(el);
    return;
  }
  if(el.hasAttribute('data-node-field')){
    DAL.applyNodeField(el);
    return;
  }
  if(el.hasAttribute('data-stat-field')){
    var proj2 = DAL.state.projects[DAL.currentProjectId];
    var adv2 = DAL.ensureAdventure(proj2);
    var idx = parseInt(el.getAttribute('data-idx'));
    var field = el.getAttribute('data-stat-field');
    var val = el.value;
    if(field === 'default') val = adv2.stats[idx].type === 'number' ? (parseFloat(val)||0) : val;
    /* An empty limit means "no limit", so blanks are stored as blanks rather
       than coerced to zero. */
    if(field === 'min' || field === 'max') val = val === '' ? '' : (parseFloat(val)||0);
    if(field === 'defaultActive') return; // handled by change
    adv2.stats[idx][field] = val;
    DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-flag-field')){
    var projFf = DAL.state.projects[DAL.currentProjectId];
    var advFf = DAL.ensureAdventure(projFf);
    var idxF = parseInt(el.getAttribute('data-idx'));
    var fieldF = el.getAttribute('data-flag-field');
    var defF = advFf.flags[idxF];
    if(!defF) return;
    if(fieldF === 'default') return; // a select, handled on change
    if(fieldF === 'key'){
      /* Renaming carries every effect and condition with it so the gates that
         depended on this flag keep working. */
      var nextKey = el.value.trim();
      if(nextKey && nextKey !== defF.key) DAL.rpg.renameFlag(advFf, defF.key, nextKey);
      else defF.key = nextKey;
    } else {
      defF[fieldF] = el.value;
    }
    DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-trait-field')){
    var proj3 = DAL.state.projects[DAL.currentProjectId];
    var adv3 = DAL.ensureAdventure(proj3);
    var idx2 = parseInt(el.getAttribute('data-idx'));
    var field2 = el.getAttribute('data-trait-field');
    adv3.traits[idx2][field2] = el.value;
    DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-item-field')){
    var proj4 = DAL.state.projects[DAL.currentProjectId];
    var adv4 = DAL.ensureAdventure(proj4);
    var idx3 = parseInt(el.getAttribute('data-idx'));
    var field3 = el.getAttribute('data-item-field');
    var val3 = el.value;
    if(field3 === 'maxStack') val3 = parseInt(val3)||1;
    if(field3 === 'stackable') val3 = val3 === 'true';
    adv4.items[idx3][field3] = val3;
    DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-choice-label')){
    var proj5 = DAL.state.projects[DAL.currentProjectId];
    var adv5 = DAL.ensureAdventure(proj5);
    var nid = el.getAttribute('data-nid');
    var node5 = adv5.nodes.find(function(n){ return n.id === nid; });
    if(node5){
      var cIdx = parseInt(el.getAttribute('data-choice-label'));
      node5.choices[cIdx].label = el.value;
      DAL.saveState();
    }
    return;
  }
  if(el.hasAttribute('data-eff-field')){
    var proj6 = DAL.state.projects[DAL.currentProjectId];
    var adv6 = DAL.ensureAdventure(proj6);
    var nid2 = el.getAttribute('data-nid');
    var node6 = adv6.nodes.find(function(n){ return n.id === nid2; });
    if(node6){
      var effType = el.getAttribute('data-eff-type');
      var effIdx2 = parseInt(el.getAttribute('data-idx'));
      var field4 = el.getAttribute('data-eff-field');
      var arr;
      if(effType === 'entry') arr = node6.entryEffects;
      else { var cIdx2 = parseInt(el.getAttribute('data-choice-idx')); arr = node6.choices[cIdx2].effects; }
      if(arr && arr[effIdx2]) arr[effIdx2][field4] = el.value;
      DAL.saveState();
    }
    return;
  }
  if(el.hasAttribute('data-cond-field')){
    var proj7 = DAL.state.projects[DAL.currentProjectId];
    var adv7 = DAL.ensureAdventure(proj7);
    var nid3 = el.getAttribute('data-nid');
    var node7 = adv7.nodes.find(function(n){ return n.id === nid3; });
    if(node7){
      var cIdx3 = parseInt(el.getAttribute('data-choice-idx'));
      var condIdx2 = parseInt(el.getAttribute('data-cond-idx'));
      var field5 = el.getAttribute('data-cond-field');
      if(node7.choices[cIdx3] && node7.choices[cIdx3].conditions[condIdx2]){
        node7.choices[cIdx3].conditions[condIdx2][field5] = el.value;
        DAL.saveState();
      }
    }
    return;
  }
});
document.addEventListener('change', function(e){
  var el = e.target;
  DAL.captureAdventureEdit(el);
  if(el.hasAttribute('data-choice-target')){
    var proj = DAL.state.projects[DAL.currentProjectId];
    var adv = DAL.ensureAdventure(proj);
    var nid = el.getAttribute('data-nid');
    var node = adv.nodes.find(function(n){ return n.id === nid; });
    if(node){
      var cIdx = parseInt(el.getAttribute('data-choice-target'));
      node.choices[cIdx].targetNodeId = el.value;
      DAL.saveState();
    }
    return;
  }
  if(el.hasAttribute('data-eff-field')){
    var efield = el.getAttribute('data-eff-field');
    var projE = DAL.state.projects[DAL.currentProjectId];
    var advE = DAL.ensureAdventure(projE);
    var nodeE = advE.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    var arrE = null;
    if(nodeE){
      if(el.getAttribute('data-eff-type') === 'entry') arrE = nodeE.entryEffects;
      else { var chE = nodeE.choices[parseInt(el.getAttribute('data-choice-idx'))]; arrE = chE && chE.effects; }
    }
    var effE = arrE && arrE[parseInt(el.getAttribute('data-idx'))];
    /* Written here as well as on input so a keyboard or assistive-technology
       pick is stored either way. */
    if(effE && efield !== 'type') effE[efield] = el.value;
    if(efield === 'type' && effE){
      /* Each effect kind has its own operators and value shape, so switching
         kind starts the row again rather than leaving a mismatched operator. */
      var freshEff = DAL.effectDefaults(el.value);
      effE.type = freshEff.type; effE.key = freshEff.key; effE.op = freshEff.op; effE.value = freshEff.value;
    }
    if(efield === 'type' || efield === 'op' || efield === 'key'){ DAL.saveState(); DAL.render(); }
    else DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-cond-field')){
    var cfield = el.getAttribute('data-cond-field');
    var projK = DAL.state.projects[DAL.currentProjectId];
    var advK = DAL.ensureAdventure(projK);
    var nodeK = advK.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    var chK = nodeK && nodeK.choices[parseInt(el.getAttribute('data-choice-idx'))];
    var condK = chK && (chK.conditions||[])[parseInt(el.getAttribute('data-cond-idx'))];
    /* Selects are written here as well as on input, so a pick made with the
       keyboard or by assistive technology is stored either way. */
    if(condK && cfield !== 'type') condK[cfield] = el.value;
    if(cfield === 'type' || cfield === 'op' || cfield === 'key'){
      /* Switching type rewrites the row to a valid shape for that type; the
         operator and value fields differ between them. */
      if(cfield === 'type' && condK){
        var fresh = DAL.conditionDefaults(el.value);
        condK.type = fresh.type; condK.key = fresh.key; condK.op = fresh.op; condK.value = fresh.value;
      }
      DAL.saveState(); DAL.render();
    }
    return;
  }
  if(el.hasAttribute('data-failure-field')){
    if(DAL.applyFailureField(el)) DAL.render();
    return;
  }
  if(el.hasAttribute('data-node-field')){
    /* Switching a scene to an ending reveals its ending-name field. */
    if(DAL.applyNodeField(el)) DAL.render();
    return;
  }
  if(el.hasAttribute('data-adv-rule')){
    var projR = DAL.state.projects[DAL.currentProjectId];
    var advR = DAL.ensureAdventure(projR);
    advR.rules[el.getAttribute('data-adv-rule')] = el.value;
    DAL.saveState(); DAL.render();
    return;
  }
  if(el.hasAttribute('data-choice-field')){
    var projF = DAL.state.projects[DAL.currentProjectId];
    var advF = DAL.ensureAdventure(projF);
    var nodeF = advF.nodes.find(function(n){ return n.id === el.getAttribute('data-nid'); });
    var chF = nodeF && nodeF.choices[parseInt(el.getAttribute('data-choice-idx'))];
    if(chF){
      chF[el.getAttribute('data-choice-field')] = el.value;
      DAL.saveState(); DAL.render();
    }
    return;
  }
  if(el.hasAttribute('data-stat-field') && el.getAttribute('data-stat-field') === 'type'){
    DAL.saveState(); DAL.render();
    return;
  }
  if(el.hasAttribute('data-flag-field') && el.getAttribute('data-flag-field') === 'default'){
    var advFc = DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]);
    var defFc = advFc.flags[parseInt(el.getAttribute('data-idx'))];
    if(defFc){ defFc['default'] = el.value === 'true'; DAL.saveState(); DAL.render(); }
    return;
  }
  if(el.hasAttribute('data-trait-field') && el.getAttribute('data-trait-field') === 'defaultActive'){
    var proj2 = DAL.state.projects[DAL.currentProjectId];
    var adv2 = DAL.ensureAdventure(proj2);
    var idx = parseInt(el.getAttribute('data-idx'));
    adv2.traits[idx].defaultActive = el.value === 'true';
    DAL.saveState();
    return;
  }
  if(el.hasAttribute('data-item-field') && (el.getAttribute('data-item-field') === 'stackable' || el.getAttribute('data-item-field') === 'slot')){
    var proj3 = DAL.state.projects[DAL.currentProjectId];
    var adv3 = DAL.ensureAdventure(proj3);
    var idx2 = parseInt(el.getAttribute('data-idx'));
    var field = el.getAttribute('data-item-field');
    if(field === 'stackable') adv3.items[idx2].stackable = el.value === 'true';
    else adv3.items[idx2].slot = el.value;
    DAL.saveState();
    return;
  }
});
document.addEventListener('focusout', function(e){
  if(DAL.isAdventureEditControl(e.target)) e.target._dalHistoryCaptured = false;
});

(function(){
  var oldEnsure = DAL.ensureAdventure;
  DAL.ensureAdventure = function(proj){
    var adv = oldEnsure(proj);
    if(!adv.gearSlots) adv.gearSlots = [
      { id:'head', label:'Head', allowedTypes:[] }, { id:'body', label:'Body', allowedTypes:[] },
      { id:'weapon', label:'Weapon', allowedTypes:[] }, { id:'accessory', label:'Accessory', allowedTypes:[] }
    ];
    if(!adv.rules) adv.rules = {};
    if(adv.rules.capacity === undefined) adv.rules.capacity = '';
    adv.gearSlots.forEach(function(slot, i){
      if(!slot.id) slot.id = 'slot'+i;
      if(!slot.label) slot.label = slot.id;
      if(!slot.allowedTypes) slot.allowedTypes = [];
    });
    adv.items.forEach(function(item){
      if(!item.type) item.type = '';
      if(item.weight === undefined) item.weight = 0;
      if(!item.useEffects) item.useEffects = [];
      if(item.consumable === undefined) item.consumable = false;
      if(item.slot && item.slot !== 'none' && !DAL.rpg.slotDef(adv, item.slot)) item.slot = 'none';
    });
    return adv;
  };

  DAL.rpgItemTypes = function(adv){
    var seen = {};
    (adv.items || []).forEach(function(item){ if((item.type || '').trim()) seen[item.type.trim()] = true; });
    return Object.keys(seen).sort();
  };
  DAL.slotOptions = function(adv, current){
    var options = [{ value:'none', label:'carried only' }].concat(DAL.rpg.gearSlots(adv).map(function(slot){ return { value:slot.id, label:slot.label }; }));
    return DAL.rpgOptions(options, current || 'none');
  };

  var oldNodeDetail = DAL.renderNodeDetail;
  DAL.renderNodeDetail = function(proj, adv, node){
    var body = oldNodeDetail(proj, adv, node);
    body = body.replace(("placeholder=\""+DAL.uiLabel("ui_Scene_title_a614208","Scene title")+"\""), ("placeholder=\""+DAL.uiLabel("ui_Scene_title_a614208","Scene title")+"\" list=\"rpgNodeTitles\""));
    body += '<datalist id="rpgNodeTitles">'+(adv.nodes||[]).map(function(n){ return '<option value="'+DAL.escapeHtml(n.title||'')+'"></option>'; }).join('')+'</datalist>';
    return DAL.panel('rpg-node-'+node.id, 'Scene authoring', body, { defaultOpen:true, className:'rpg-node-panel' });
  };

  DAL.renderStatsTraits = function(proj){
    var adv = DAL.ensureAdventure(proj), html = '<div class="u-measure-mid rpg-tools">';
    var stats = ("<p class=\"rpg-intro\">"+DAL.uiLabel("ui_Use_stats_for_measured_values_and_text_Use_7a98090","Use stats for measured values and text. Use traits for every yes/no fact; new boolean stats are intentionally unavailable so a choice always has one clear home.")+"</p>");
    stats += ("<div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("ui_Stats_b4a7365","Stats")+"</div><button class=\"btn primary\" data-action=\"sg-add-stat\">"+DAL.uiLabel("ui__Add_Stat_8e2b1ec","+ Add Stat")+"</button></div><div class=\"card rpg-table-wrap\"><table class=\"stats-table rpg-responsive-table\"><thead><tr><th>"+DAL.uiLabel("ui_Key_99a52df","Key")+"</th><th>"+DAL.uiLabel("label","Label")+"</th><th>"+DAL.uiLabel("ui_Kind_f5387f9","Kind")+"</th><th>"+DAL.uiLabel("ui_Default_21b111c","Default")+"</th><th>"+DAL.uiLabel("ui_Min_dea7933","Min")+"</th><th>"+DAL.uiLabel("ui_Max_a1a5936","Max")+"</th><th></th></tr></thead><tbody>");
    (adv.stats||[]).forEach(function(s, i){
      var numeric = (s.type||'number') === 'number', legacy = s.type === 'boolean';
      stats += '<tr data-sel="rpg-stat:'+s.key+'" data-ctx="rpg-stat" data-ctx-id="'+s.key+'" data-drag="rpg-stat:'+s.key+'" data-drag-label="'+DAL.escapeHtml(s.label||s.key)+'"><td data-label="Key"><input value="'+DAL.escapeHtml(s.key)+'" data-stat-field="key" data-idx="'+i+'"></td><td data-label="Label"><input value="'+DAL.escapeHtml(s.label)+'" data-stat-field="label" data-idx="'+i+'"></td><td data-label="Kind">'+(legacy ? ("<span class=\"u-hint\">"+DAL.uiLabel("ui_legacy_yes_no_7bfc65c","legacy yes/no")+"</span> <button class=\"btn sm\" data-action=\"sg-convert-bool-stat\" data-idx=\"")+i+("\">"+DAL.uiLabel("ui_Convert_5cd425f","Convert")+"</button>") : '<select data-stat-field="type" data-idx="'+i+'"><option value="number"'+(numeric?' selected':'')+(">"+DAL.uiLabel("ui_number_12886f9","number")+"</option><option value=\"text\"")+(!numeric?' selected':'')+(">"+DAL.uiLabel("ui_text_982d9e3","text")+"</option></select>"))+'</td><td data-label="Default"><input value="'+DAL.escapeHtml(String(s.default === undefined ? '' : s.default))+'" data-stat-field="default" data-idx="'+i+'"></td><td data-label="Minimum">'+(numeric?'<input value="'+DAL.escapeHtml(s.min==null?'':String(s.min))+'" data-stat-field="min" data-idx="'+i+'">':'—')+'</td><td data-label="Maximum">'+(numeric?'<input value="'+DAL.escapeHtml(s.max==null?'':String(s.max))+'" data-stat-field="max" data-idx="'+i+'">':'—')+'</td><td class="rpg-row-actions"><button class="btn sm danger" data-action="sg-delete-stat" data-idx="'+i+("\">"+DAL.uiLabel("menu_edit_delete","Delete")+"</button></td></tr>");
    });
    if(!(adv.stats||[]).length) stats += ("<tr><td colspan=\"7\" class=\"rpg-empty\">"+DAL.uiLabel("ui_No_stats_defined_59d7d48","No stats defined")+"</td></tr>");
    stats += '</tbody></table></div>';
    var traits = ("<p class=\"rpg-intro\">"+DAL.uiLabel("ui_Traits_are_the_app_s_single_yes_no_system__a1a0e6d","Traits are the app’s single yes/no system: “met the king”, “knows lockpicking”, or “cursed”.")+"</p><div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("ui_Traits_e0ab4ad","Traits")+"</div><button class=\"btn primary\" data-action=\"sg-add-trait\">"+DAL.uiLabel("ui__Add_Trait_57ffd42","+ Add Trait")+"</button></div><div class=\"card rpg-table-wrap\"><table class=\"stats-table rpg-responsive-table\"><thead><tr><th>"+DAL.uiLabel("ui_Key_99a52df","Key")+"</th><th>"+DAL.uiLabel("label","Label")+"</th><th>"+DAL.uiLabel("ui_Description_526e008","Description")+"</th><th>"+DAL.uiLabel("ui_Default_21b111c","Default")+"</th><th></th></tr></thead><tbody>");
    (adv.traits||[]).forEach(function(t, i){ traits += '<tr><td data-label="Key"><input value="'+DAL.escapeHtml(t.key)+'" data-trait-field="key" data-idx="'+i+'"></td><td data-label="Label"><input value="'+DAL.escapeHtml(t.label)+'" data-trait-field="label" data-idx="'+i+'"></td><td data-label="Description"><input value="'+DAL.escapeHtml(t.description||'')+'" data-trait-field="description" data-idx="'+i+'"></td><td data-label="Default"><select data-trait-field="defaultActive" data-idx="'+i+'"><option value="true"'+(t.defaultActive?' selected':'')+(">"+DAL.uiLabel("ui_set_6ee0eb4","set")+"</option><option value=\"false\"")+(!t.defaultActive?' selected':'')+(">"+DAL.uiLabel("ui_clear_913a4cb","clear")+"</option></select></td><td class=\"rpg-row-actions\"><button class=\"btn sm danger\" data-action=\"sg-delete-trait\" data-idx=\"")+i+("\">"+DAL.uiLabel("menu_edit_delete","Delete")+"</button></td></tr>"); });
    if(!(adv.traits||[]).length) traits += ("<tr><td colspan=\"5\" class=\"rpg-empty\">"+DAL.uiLabel("ui_No_traits_defined_3a7c276","No traits defined")+"</td></tr>");
    traits += '</tbody></table></div>';
    html += DAL.panel('rpg-stats', 'Stats and traits', stats + traits, { defaultOpen:true });
    html += DAL.panel('rpg-flags', 'Flags', DAL.renderFlagTable(adv), { defaultOpen:false, badge:(adv.flags||[]).length || '' });
    html += DAL.panel('rpg-run-rules', 'Run-ending rules', DAL.renderFailureRules(adv), { defaultOpen:false, badge:(DAL.rpg.rules(adv).failures||[]).length || '' });
    return html + '</div>';
  };

  /* Flags are the engine's raw yes/no channel, kept for imported projects and
     for authors who prefer them to traits. Declaring one here gives it a
     starting value and a label; a flag typed straight into an effect still
     works and is offered for adoption so it stops being invisible. */
  DAL.renderFlagTable = function(adv){
    var R = DAL.rpg;
    var html = ("<p class=\"rpg-intro\">"+DAL.uiLabel("ui_Traits_are_the_recommended_yes_no_system_F_29cce31","Traits are the recommended yes/no system. Flags do the same job with less structure — declare one here to give it a starting value and see everywhere it is used.")+"</p>");
    html += ("<div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("ui_Declared_flags_f3de505","Declared flags")+"</div><button class=\"btn primary\" data-action=\"sg-add-flag\">"+DAL.uiLabel("ui__Add_Flag_dff5e23","+ Add Flag")+"</button></div>");
    html += ("<div class=\"card rpg-table-wrap\"><table class=\"stats-table rpg-responsive-table\"><thead><tr><th>"+DAL.uiLabel("ui_Key_99a52df","Key")+"</th><th>"+DAL.uiLabel("label","Label")+"</th><th>"+DAL.uiLabel("ui_Starts_96dbede","Starts")+"</th><th>"+DAL.uiLabel("ui_Set_b6f6f3a","Set")+"</th><th>"+DAL.uiLabel("ui_Checked_0efd92a","Checked")+"</th><th></th></tr></thead><tbody>");
    (adv.flags||[]).forEach(function(f, i){
      var writers = R.flagWriters(adv, f.key).length, readers = R.flagReaders(adv, f.key).length;
      html += '<tr><td data-label="Key"><input value="'+DAL.escapeHtml(f.key||'')+'" data-flag-field="key" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_metTheWizard_bbc603e","metTheWizard")+"\"></td>")+
        '<td data-label="Label"><input value="'+DAL.escapeHtml(f.label||'')+'" data-flag-field="label" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_Met_the_wizard_f78a6cd","Met the wizard")+"\"></td>")+
        '<td data-label="Starts"><select data-flag-field="default" data-idx="'+i+'"><option value="false"'+(f['default']?'':' selected')+(">"+DAL.uiLabel("ui_clear_913a4cb","clear")+"</option><option value=\"true\"")+(f['default']?' selected':'')+(">"+DAL.uiLabel("ui_set_6ee0eb4","set")+"</option></select></td>")+
        '<td data-label="Set">'+(writers ? writers + ' place' + (writers===1?'':'s') : ("<span class=\"u-hint\">"+DAL.uiLabel("ui_never_set_b6cedfa","never set")+"</span>"))+'</td>'+
        '<td data-label="Checked">'+(readers ? readers + ' choice' + (readers===1?'':'s') : ("<span class=\"u-hint\">"+DAL.uiLabel("ui_unused_febe1d7","unused")+"</span>"))+'</td>'+
        '<td class="rpg-row-actions"><button class="btn sm danger" data-action="sg-delete-flag" data-idx="'+i+("\">"+DAL.uiLabel("menu_edit_delete","Delete")+"</button></td></tr>");
    });
    if(!(adv.flags||[]).length) html += ("<tr><td colspan=\"6\" class=\"rpg-empty\">"+DAL.uiLabel("ui_No_flags_declared_5b9b40f","No flags declared")+"</td></tr>");
    html += '</tbody></table></div>';

    var loose = R.undeclaredFlags(adv);
    if(loose.length){
      html += ("<p class=\"rpg-intro\" style=\"margin-top:12px\">"+DAL.uiLabel("ui_Used_in_the_story_but_not_declared_adopt_o_728ad4c","Used in the story but not declared — adopt one to give it a starting value, or check it for a typo.")+"</p><div class=\"rpg-loose-flags\">");
      loose.forEach(function(k){
        html += '<span class="rpg-loose-flag">'+DAL.escapeHtml(k)+
          '<button class="btn sm" data-action="sg-adopt-flag" data-key="'+DAL.escapeHtml(k)+("\">"+DAL.uiLabel("ui_Adopt_0ed3345","Adopt")+"</button></span>");
      });
      html += '</div>';
    }
    return html;
  };

  DAL.renderItems = function(proj){
    var adv = DAL.ensureAdventure(proj), types = DAL.rpgItemTypes(adv), html = '<div class="u-measure-wide rpg-tools">';
    var gear = ("<p class=\"rpg-intro\">"+DAL.uiLabel("ui_Slots_are_author_defined_A_restriction_is__57d7ae1","Slots are author-defined. A restriction is a comma-separated list of item types; leave it blank to accept any type.")+"</p><div class=\"rpg-slot-list\">");
    DAL.rpg.gearSlots(adv).forEach(function(slot, i){ gear += '<div class="rpg-slot-card"><input class="form-input" value="'+DAL.escapeHtml(slot.label)+'" data-slot-field="label" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_Slot_name_cfd7a32","Slot name")+"\"><input class=\"form-input\" value=\"")+DAL.escapeHtml((slot.allowedTypes||[]).join(', '))+'" data-slot-field="allowedTypes" data-idx="'+i+("\" list=\"rpgItemTypes\" placeholder=\""+DAL.uiLabel("ui_Allowed_item_types_277235c","Allowed item types")+"\"><div class=\"rpg-slot-actions\"><button class=\"btn sm\" data-action=\"sg-slot-up\" data-idx=\"")+i+'"'+(i?'':' disabled')+'>↑</button><button class="btn sm" data-action="sg-slot-down" data-idx="'+i+'"'+(i < adv.gearSlots.length-1?'':' disabled')+'>↓</button><button class="btn sm danger" data-action="sg-delete-slot" data-idx="'+i+("\">"+DAL.uiLabel("menu_edit_delete","Delete")+"</button></div></div>"); });
    gear += ("</div><button class=\"btn sm\" data-action=\"sg-add-slot\">"+DAL.uiLabel("ui__Add_Slot_63c896c","+ Add Slot")+"</button><datalist id=\"rpgItemTypes\">")+types.map(function(type){ return '<option value="'+DAL.escapeHtml(type)+'"></option>'; }).join('')+'</datalist>';
    html += DAL.panel('rpg-gear-slots', 'Gear slots', gear, { defaultOpen:true, badge:adv.gearSlots.length });
    var items = ("<div class=\"section-header\"><div class=\"section-title\">"+DAL.uiLabel("ui_Items_fb8e7a1","Items")+"</div><button class=\"btn primary\" data-action=\"sg-add-item\">"+DAL.uiLabel("ui__Add_Item_24da0c7","+ Add Item")+"</button></div><p class=\"rpg-intro\">"+DAL.uiLabel("ui_Stack_limits_and_capacity_are_enforced_at__68fddca","Stack limits and capacity are enforced at play time. Consumables spend one item and then run their listed effects.")+"</p><label class=\"form-label\">"+DAL.uiLabel("ui_Carrying_capacity_4170ff2","Carrying capacity ")+"<span class=\"u-hint\">"+DAL.uiLabel("ui_Leave_blank_for_unlimited_total_weight__84077d5","Leave blank for unlimited total weight.")+"</span></label><input class=\"form-input rpg-capacity\" value=\"")+DAL.escapeHtml(String(adv.rules.capacity == null ? '' : adv.rules.capacity))+("\" data-adv-capacity placeholder=\""+DAL.uiLabel("ui_unlimited_2044fbd","unlimited")+"\" inputmode=\"decimal\"><div class=\"card rpg-table-wrap\"><table class=\"stats-table rpg-responsive-table rpg-items-table\"><thead><tr><th>"+DAL.uiLabel("ui_Item_652bcc3","Item")+"</th><th>"+DAL.uiLabel("ui_Type_baaddf7","Type")+"</th><th>"+DAL.uiLabel("ui_Stack_e551641","Stack")+"</th><th>"+DAL.uiLabel("ui_Weight_81d27ef","Weight")+"</th><th>"+DAL.uiLabel("ui_Gear_slot_f9b07c1","Gear slot")+"</th><th>"+DAL.uiLabel("ui_Use_c36d819","Use")+"</th><th></th></tr></thead><tbody>");
    (adv.items||[]).forEach(function(item, i){
      var use = (item.useEffects||[]);
      items += '<tr data-sel="rpg-item:'+DAL.escapeHtml(item.id)+'" data-ctx="rpg-item" data-ctx-id="'+DAL.escapeHtml(item.id)+'" data-drag="rpg-item:'+DAL.escapeHtml(item.id)+'" data-drag-label="'+DAL.escapeHtml(item.name||'Untitled item')+'"><td data-label="Item"><input value="'+DAL.escapeHtml(item.name||'')+'" data-item-field="name" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("worldField_name","Name")+"\"><input value=\"")+DAL.escapeHtml(item.description||'')+'" data-item-field="description" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_Description_526e008","Description")+"\"></td><td data-label=\"Type\"><input value=\"")+DAL.escapeHtml(item.type||'')+'" data-item-field="type" data-idx="'+i+("\" list=\"rpgItemTypes\" placeholder=\""+DAL.uiLabel("ui_e_g_blade_75ce4ff","e.g. blade")+"\"></td><td data-label=\"Stack\"><select data-item-field=\"stackable\" data-idx=\"")+i+'"><option value="false"'+(!item.stackable?' selected':'')+(">"+DAL.uiLabel("ui_single_947f187","single")+"</option><option value=\"true\"")+(item.stackable?' selected':'')+(">"+DAL.uiLabel("ui_stack_6ee08e6","stack")+"</option></select><input value=\"")+DAL.escapeHtml(String(item.maxStack||1))+'" data-item-field="maxStack" data-idx="'+i+("\" placeholder=\""+DAL.uiLabel("ui_limit_55ea09e","limit")+"\"></td><td data-label=\"Weight\"><input value=\"")+DAL.escapeHtml(String(item.weight||0))+'" data-item-field="weight" data-idx="'+i+'" inputmode="decimal"></td><td data-label="Gear slot"><select data-item-field="slot" data-idx="'+i+'">'+DAL.slotOptions(adv, item.slot)+'</select></td><td data-label="Use"><select data-item-field="consumable" data-idx="'+i+'"><option value="false"'+(!item.consumable?' selected':'')+(">"+DAL.uiLabel("ui_not_usable_9e2c58e","not usable")+"</option><option value=\"true\"")+(item.consumable?' selected':'')+(">"+DAL.uiLabel("ui_consumable_242e701","consumable")+"</option></select>")+(item.consumable?'<button class="btn sm" data-action="item-add-use-effect" data-idx="'+i+("\">"+DAL.uiLabel("ui__effect_dc25f09","+ effect")+"</button><span class=\"u-hint\">")+use.length+' effect'+(use.length===1?'':'s')+'</span>':'')+'</td><td class="rpg-row-actions"><button class="btn sm danger" data-action="sg-delete-item" data-idx="'+i+("\">"+DAL.uiLabel("menu_edit_delete","Delete")+"</button></td></tr>");
      if(item.consumable && use.length){ items += '<tr class="rpg-effect-row"><td colspan="7" class="rpg-use-effects">'+use.map(function(eff, ei){ return DAL.renderItemUseEffect(i, ei, eff, adv); }).join('')+'</td></tr>'; }
    });
    if(!(adv.items||[]).length) items += ("<tr><td colspan=\"7\" class=\"rpg-empty\">"+DAL.uiLabel("ui_No_items_defined_801b73d","No items defined")+"</td></tr>");
    items += '</tbody></table></div><input type="file" id="itemImageInput" accept="image/*" style="display:none">';
    html += DAL.panel('rpg-items', 'Inventory and items', items, { defaultOpen:true, badge:(adv.items||[]).length || '' });
    return html + '</div>';
  };

  DAL.renderItemUseEffect = function(itemIdx, effectIdx, eff, adv){
    var attrs = ' data-item-idx="'+itemIdx+'" data-use-eff-idx="'+effectIdx+'"';
    return '<div class="rpg-use-effect">'+DAL.escapeHtml(DAL.rpg.describeEffect(eff, adv))+' <button class="btn sm danger" data-action="item-delete-use-effect"'+attrs+'>×</button></div>';
  };

  var oldEffectRow = DAL.renderEffectRow;
  DAL.EFFECT_OPS.stat.push({ value:'copy', label:'copies from' });
  DAL.renderEffectRow = function(prefix, idx, eff, adv, nid, choiceIdx){
    var html = oldEffectRow(prefix, idx, eff, adv, nid, choiceIdx);
    if((eff.type||'stat') === 'stat' && eff.op === 'copy'){
      var attrs = ' data-eff-type="'+(prefix.indexOf('choice')===0?'choice':'entry')+'" data-nid="'+DAL.escapeHtml(nid||'')+'" data-choice-idx="'+(choiceIdx===undefined?'':choiceIdx)+'" data-idx="'+idx+'"';
      html = html.replace('</div>', '<select class="form-select" data-eff-field="valueStatKey"'+attrs+'>'+DAL.rpgOptions(DAL.rpgPickLists(adv).stats, eff.valueStatKey, '— source stat —')+'</select></div>');
    }
    return html;
  };
  var oldConditionRow = DAL.renderConditionRow;
  DAL.renderConditionRow = function(nid, choiceIdx, condIdx, cond, adv){
    var html = oldConditionRow(nid, choiceIdx, condIdx, cond, adv);
    if((cond.type||'stat') === 'stat'){
      var attrs = ' data-nid="'+DAL.escapeHtml(nid)+'" data-choice-idx="'+choiceIdx+'" data-cond-idx="'+condIdx+'"';
      var mode = '<select class="form-select" data-cond-field="valueSource"'+attrs+'><option value="literal"'+(cond.valueSource !== 'stat'?' selected':'')+(">"+DAL.uiLabel("ui_number_12886f9","number")+"</option><option value=\"stat\"")+(cond.valueSource === 'stat'?' selected':'')+(">"+DAL.uiLabel("ui_another_stat_e9964c4","another stat")+"</option></select>");
      var value = cond.valueSource === 'stat' ? '<select class="form-select" data-cond-field="valueStatKey"'+attrs+'>'+DAL.rpgOptions(DAL.rpgPickLists(adv).numStats, cond.valueStatKey, '— compare with —')+'</select>' : '';
      html = html.replace('</div>', mode+value+'</div>');
    }
    return html;
  };

  var oldPanels = DAL.renderPlaytestPanels;
  DAL.renderPlaytestPanels = function(adv){
    var st = DAL.playtestState, node = DAL.rpg.currentNode(st, adv), choices = DAL.rpg.choiceStates(node, st, adv);
    var html = DAL.panel('rpg-live-state', 'Live state', oldPanels(adv), { defaultOpen:true });
    var visits = Object.keys(st.visited||{}).map(function(id){ return '<div class="playtest-stat"><span>'+DAL.escapeHtml(DAL.rpg.nodeTitle(adv,id))+'</span><span>×'+DAL.rpg.visitCount(st,id)+'</span></div>'; }).join('') || ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_No_scenes_visited_78db7e1","No scenes visited")+"</div>");
    var gates = choices.map(function(cs){ return '<div class="rpg-gate '+(cs.ok&&!cs.broken?'open':cs.hidden?'hidden':'locked')+'"><strong>'+DAL.escapeHtml(cs.choice.label||'Continue')+'</strong><span>'+(cs.ok&&!cs.broken?'available':cs.hidden?'hidden: ':'locked: ')+DAL.escapeHtml(cs.broken?'missing destination':cs.unmet.join(cs.logic==='any'?' or ':' and '))+'</span></div>'; }).join('') || ("<div class=\"playtest-empty\">"+DAL.uiLabel("ui_No_choices_48790aa","No choices")+"</div>");
    html += DAL.panel('rpg-visited', 'Visited scenes', visits, { defaultOpen:false, badge:Object.keys(st.visited||{}).length || '' });
    html += DAL.panel('rpg-choice-debug', 'Choice visibility and locks', gates, { defaultOpen:true, badge:choices.length || '' });
    return html;
  };

  DAL.CTX = DAL.CTX || {}; DAL.SELECT = DAL.SELECT || {}; DAL.PASTE = DAL.PASTE || {}; DAL.CLIP_LABELS = DAL.CLIP_LABELS || {};
  DAL.CLIP_LABELS['rpg-node'] = 'Scene'; DAL.CLIP_LABELS['rpg-item'] = 'Item'; DAL.CLIP_LABELS['rpg-stat'] = 'Stat';
  DAL.CTX['rpg-node'] = function(id){ return [{ heading:'Scene' }, { label:'Edit scene', action:'rpg-edit-node', data:{ nid:id } }, { label:'Connect from this scene…', action:'rpg-start-connect', data:{ nid:id } }, { label:'Add', submenu:[{label:'Illustration…',action:'rpg-node-image',data:{nid:id}},{label:'Audio, narration, or sound effect…',action:'rpg-node-audio',data:{nid:id}},{label:'Choice',action:'rpg-node-choice',data:{nid:id}},{label:'Item effect on arrival',action:'rpg-node-item-effect',data:{nid:id}}] }, { divider:true }, { label:'Cut', action:'edit-cut' }, { label:'Copy', action:'edit-copy' }, { divider:true }, { label:'Delete', action:'edit-delete', danger:true }]; };
  DAL.CTX['rpg-item'] = function(id){ return [{ heading:'Item' }, { label:'Copy', action:'rpg-copy-item', data:{ iid:id } }, { label:'Duplicate', action:'rpg-duplicate-item', data:{ iid:id } }]; };
  DAL.CTX['rpg-stat'] = function(id){ return [{ heading:'Stat' }, { label:'Copy', action:'rpg-copy-stat', data:{ skey:id } }]; };
  DAL.SELECT['rpg-node'] = { label:function(id){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]); return DAL.rpg.nodeTitle(a,id); }, copy:function(id){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]); return DAL.clone(DAL.rpg.nodeById(a,id)); }, remove:function(id){ DAL.handleAdventureClick('sg-delete-node',{ getAttribute:function(k){ return k==='data-nid'?id:''; } }); } };
  DAL.SELECT['rpg-item'] = { label:function(id){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]); return DAL.rpg.itemName(a,id); }, copy:function(id){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]); return DAL.clone(DAL.rpg.itemDef(a,id)); } };
  DAL.SELECT['rpg-stat'] = { label:function(id){ return id; }, copy:function(id){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]); return DAL.clone(DAL.rpg.statDef(a,id)); } };
  DAL.PASTE['rpg-node'] = function(payload){ var p=DAL.state.projects[DAL.currentProjectId], a=DAL.ensureAdventure(p), n=DAL.clone(payload), xy=DAL.nodeSpawnPoint(p,a); DAL.pushHistory(); n.id=DAL.uid('node'); n.title=(n.title||'Scene')+' copy'; n.x=xy.x; n.y=xy.y; a.nodes.push(n); DAL.selectedNodeId=n.id; DAL.saveState(); DAL.render(); };
  DAL.PASTE['rpg-item'] = function(payload){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]), it=DAL.clone(payload); it.id=DAL.uid('item'); it.name=(it.name||'Item')+' copy'; a.items.push(it); DAL.saveState(); DAL.render(); };
  DAL.PASTE['rpg-stat'] = function(payload){ var a=DAL.ensureAdventure(DAL.state.projects[DAL.currentProjectId]), s=DAL.clone(payload); s.id=DAL.uid('stat'); s.key=(s.key||'stat')+'_copy'; s.label=(s.label||s.key)+' copy'; a.stats.push(s); DAL.saveState(); DAL.render(); };

  var oldClick = DAL.handleAdventureClick;
  DAL.handleAdventureClick = function(action, el, e){
    var proj = DAL.state.projects[DAL.currentProjectId], adv = proj && DAL.ensureAdventure(proj), idx, item;
    if(action === 'show-integrity' || action === 'sg-checkup'){ DAL.openCheckup(); return; }
    if(action === 'rpg-edit-node'){ DAL.connectMode=false; DAL.selectedNodeId=el.getAttribute('data-nid'); DAL.render(); return; }
    if(action === 'rpg-start-connect'){ DAL.selectedNodeId=null; DAL.connectFromNodeId=el.getAttribute('data-nid'); DAL.connectMode=true; DAL.render(); DAL.toast((DAL.i18n?DAL.i18n.text("ui_Select_the_destination_scene_03f2e0f","Select the destination scene"):"Select the destination scene"),'info'); return; }
    if(action === 'rpg-node-image'){ DAL.selectedNodeId=el.getAttribute('data-nid'); DAL.render(); setTimeout(function(){ var input=document.getElementById('sceneImageInput'); if(input){ DAL._uploadSceneNodeId=DAL.selectedNodeId; input.click(); } },0); return; }
    if(action === 'rpg-node-audio'){ DAL.selectedNodeId=el.getAttribute('data-nid'); DAL.state.panels=DAL.state.panels||{}; DAL.state.panels['audio-bind-node']=true; DAL.render(); return; }
    if(action === 'rpg-node-choice'){ var choiceNode=DAL.rpg.nodeById(adv,el.getAttribute('data-nid')); if(choiceNode){ DAL.pushHistory(); choiceNode.choices=choiceNode.choices||[]; choiceNode.choices.push({id:DAL.uid('choice'),label:'Continue',targetNodeId:'',conditions:[],effects:[]}); DAL.selectedNodeId=choiceNode.id; DAL.saveState(); DAL.render(); } return; }
    if(action === 'rpg-node-item-effect'){ var effectNode=DAL.rpg.nodeById(adv,el.getAttribute('data-nid')); if(effectNode){ DAL.pushHistory(); effectNode.entryEffects=effectNode.entryEffects||[]; effectNode.entryEffects.push(DAL.effectDefaults('inventory')); DAL.selectedNodeId=effectNode.id; DAL.saveState(); DAL.render(); } return; }
    if(action === 'rpg-copy-item' || action === 'rpg-duplicate-item'){ DAL.clipCopy('rpg-item','Item',DAL.SELECT['rpg-item'].copy(el.getAttribute('data-iid')),true); if(action==='rpg-duplicate-item') DAL.clipPaste('rpg-item'); return; }
    if(action === 'rpg-copy-stat'){ DAL.clipCopy('rpg-stat','Stat',DAL.SELECT['rpg-stat'].copy(el.getAttribute('data-skey')),true); return; }
    if(action === 'sg-add-slot'){ adv.gearSlots.push({ id:DAL.uid('slot'), label:'New slot', allowedTypes:[] }); DAL.saveState(); DAL.render(); return; }
    if(action === 'sg-delete-slot'){ idx=parseInt(el.getAttribute('data-idx')); var removed=adv.gearSlots[idx]; adv.items.forEach(function(it){ if(it.slot===removed.id) it.slot='none'; }); adv.gearSlots.splice(idx,1); DAL.saveState(); DAL.render(); return; }
    if(action === 'sg-slot-up' || action === 'sg-slot-down'){ idx=parseInt(el.getAttribute('data-idx')); var to=action==='sg-slot-up'?idx-1:idx+1; if(adv.gearSlots[to]){ var temp=adv.gearSlots[idx]; adv.gearSlots[idx]=adv.gearSlots[to]; adv.gearSlots[to]=temp; DAL.saveState(); DAL.render(); } return; }
    if(action === 'item-add-use-effect'){ item=adv.items[parseInt(el.getAttribute('data-idx'))]; item.useEffects.push(DAL.effectDefaults('stat')); DAL.saveState(); DAL.render(); return; }
    if(action === 'item-delete-use-effect'){ item=adv.items[parseInt(el.getAttribute('data-item-idx'))]; item.useEffects.splice(parseInt(el.getAttribute('data-use-eff-idx')),1); DAL.saveState(); DAL.render(); return; }
    if(action === 'sg-convert-bool-stat'){ idx=parseInt(el.getAttribute('data-idx')); var stat=adv.stats[idx]; if(stat){ var base=stat.key, key=base, n=2; while(DAL.rpg.traitDef(adv,key)) key=base+'_'+n++; adv.traits.push({ id:DAL.uid('trait'), key:key, label:stat.label||key, description:'Converted from a legacy boolean stat.', defaultActive:stat.default===true||stat.default==='true' }); (adv.nodes||[]).forEach(function(node){ (node.choices||[]).forEach(function(ch){ (ch.conditions||[]).forEach(function(c){ if(c.type==='stat'&&c.key===stat.key){ c.type='trait'; c.key=key; c.op=(c.value===false||c.value==='false'||c.op==='=='&&String(c.value)==='false')?'inactive':'active'; delete c.value; } }); (ch.effects||[]).forEach(function(f){ if(f.type==='stat'&&f.key===stat.key){ f.type='trait'; f.key=key; f.op=(f.value===false||f.value==='false')?'remove':'grant'; delete f.value; } }); }); (node.entryEffects||[]).forEach(function(f){ if(f.type==='stat'&&f.key===stat.key){ f.type='trait'; f.key=key; f.op=(f.value===false||f.value==='false')?'remove':'grant'; delete f.value; } }); }); adv.stats.splice(idx,1); DAL.saveState(); DAL.render(); } return; }
    if(action === 'pt-use'){ DAL.playtestPush(); var used=DAL.rpg.useItem(DAL.playtestState,adv,el.getAttribute('data-item')); if(!used.ok){ DAL.playtestPast.pop(); DAL.toast(used.reason||'That item cannot be used.','warning'); } else { if(used.redirect) DAL.rpg.enter(DAL.playtestState,adv,used.redirect,'Used item'); if(used.ended) DAL.playtestState.ended=used.ended; } DAL.render(); return; }
    return oldClick(action,el,e);
  };

  var oldCheckup = DAL.renderCheckup;
  DAL.renderCheckup = function(adv){
    var report = DAL.rpg.audit(adv), groups = { problem:[], warning:[], info:[] };
    (report.issues||[]).forEach(function(issue){ (groups[issue.level] || groups.warning).push(issue); });
    if(!report.issues.length) return ("<p class=\"rpg-integrity-ok\">"+DAL.uiLabel("ui_No_integrity_issues_found__897c809","No integrity issues found.")+"</p>");
    var html = '<p class="rpg-intro">'+report.problems+' blocking issue'+(report.problems===1?'':'s')+' and '+report.warnings+' warning'+(report.warnings===1?'':'s')+'. Click an issue to open its scene.</p>';
    ['problem','warning','info'].forEach(function(level){ if(!groups[level].length) return; html += '<div class="checkup-head">'+(level==='problem'?'Blocking':level==='warning'?'Warnings':'Notes')+'</div>'; groups[level].forEach(function(i){ html += '<button class="rpg-integrity-row '+level+'" data-action="checkup-goto" data-nid="'+DAL.escapeHtml(i.nodeId||'')+'"'+(i.nodeId?'':' disabled')+'><span>'+DAL.escapeHtml(i.scope)+'</span><strong>'+DAL.escapeHtml(i.text)+'</strong></button>'; }); });
    return html;
  };

  document.addEventListener('input', function(e){
    var el=e.target, proj=DAL.state.projects[DAL.currentProjectId]; if(!proj) return; var adv=DAL.ensureAdventure(proj), idx;
    if(el.hasAttribute('data-slot-field')){ idx=parseInt(el.getAttribute('data-idx')); var field=el.getAttribute('data-slot-field'); if(field==='allowedTypes') adv.gearSlots[idx][field]=el.value.split(',').map(function(v){ return v.trim(); }).filter(Boolean); else adv.gearSlots[idx][field]=el.value; DAL.saveState(); return; }
    if(el.hasAttribute('data-adv-capacity')){ adv.rules.capacity=el.value===''?'':Math.max(0,parseFloat(el.value)||0); DAL.saveState(); return; }
    if(el.hasAttribute('data-item-field')){ idx=parseInt(el.getAttribute('data-idx')); var f=el.getAttribute('data-item-field'); if(adv.items[idx] && (f==='weight'||f==='maxStack')){ adv.items[idx][f]=f==='weight'?Math.max(0,parseFloat(el.value)||0):Math.max(1,parseInt(el.value)||1); DAL.saveState(); } }
  });
  document.addEventListener('change', function(e){
    var el=e.target, proj=DAL.state.projects[DAL.currentProjectId]; if(!proj) return; var adv=DAL.ensureAdventure(proj), idx;
    if(el.hasAttribute('data-item-field') && el.getAttribute('data-item-field')==='consumable'){ idx=parseInt(el.getAttribute('data-idx')); adv.items[idx].consumable=el.value==='true'; DAL.saveState(); DAL.render(); }
    if(el.hasAttribute('data-eff-field') && el.getAttribute('data-eff-field')==='op' && el.value==='copy') DAL.render();
    if(el.hasAttribute('data-cond-field') && (el.getAttribute('data-cond-field')==='valueSource' || el.getAttribute('data-cond-field')==='valueStatKey')) DAL.render();
  });

  document.addEventListener('change', function(e){
    var input=e.target, file=input.files&&input.files[0];
    if((input.id !== 'sceneImageInput' && input.id !== 'itemImageInput') || !file) return;
    if(file.size > 2*1024*1024 && !confirm('This image is over 2 MB. It will be stored inside this project and may consume significant browser storage. Continue?')){ input.value=''; return; }
    var reader=new FileReader();
    reader.onload=function(){ var proj=DAL.state.projects[DAL.currentProjectId], adv=DAL.ensureAdventure(proj); if(input.id==='sceneImageInput'){ var node=DAL.rpg.nodeById(adv,DAL._uploadSceneNodeId); if(node){ node.images=node.images||[]; node.images.push({ dataUrl:reader.result, name:file.name }); } } else { var item=adv.items[parseInt(DAL._uploadItemIdx)]; if(item) item.imageDataUrl=reader.result; } DAL.saveState(); DAL.render(); };
    reader.readAsDataURL(file);
  });

  DAL.DROP = DAL.DROP || {};
  DAL.DROP['rpg-item'] = function(payload, zone){ var proj=DAL.state.projects[DAL.currentProjectId], adv=DAL.ensureAdventure(proj), node=DAL.rpg.nodeById(adv,zone.getAttribute('data-nid')); if(node){ DAL.pushHistory(); node.entryEffects=node.entryEffects||[]; node.entryEffects.push({ type:'inventory', op:'give', key:payload.id, value:1 }); DAL.saveState(); DAL.render(); DAL.toast((DAL.i18n?DAL.i18n.text("ui_Item_grant_added_to_scene__e085078","Item grant added to scene."):"Item grant added to scene."),'success'); } };
  DAL.DROP['rpg-stat'] = function(payload, zone){ var proj=DAL.state.projects[DAL.currentProjectId], adv=DAL.ensureAdventure(proj), node=DAL.rpg.nodeById(adv,zone.getAttribute('data-nid')); if(node){ DAL.pushHistory(); node.entryEffects=node.entryEffects||[]; node.entryEffects.push({ type:'stat', op:'add', key:payload.id, value:1 }); DAL.saveState(); DAL.render(); DAL.toast((DAL.i18n?DAL.i18n.text("ui_Stat_change_added_to_scene__4141e29","Stat change added to scene."):"Stat change added to scene."),'success'); } };
})();

(function(){
  DAL.renderItemUseEffect = function(itemIdx, effectIdx, eff, adv){
    var kind=eff.type||'stat', lists=DAL.rpgPickLists(adv), attrs=' data-item-idx="'+itemIdx+'" data-use-eff-idx="'+effectIdx+'"';
    var keys=kind==='stat'?lists.stats:kind==='trait'?lists.traits:(kind==='inventory'||kind==='equip')?lists.items:kind==='goto'?lists.nodes:[];
    var keyField=kind==='flag'||kind==='end'?'<input class="form-input" data-item-use-field="key"'+attrs+' value="'+DAL.escapeHtml(eff.key||'')+'" placeholder="'+(kind==='end'?'ending name':'flag name')+'">':'<select class="form-select" data-item-use-field="key"'+attrs+'>'+DAL.rpgOptions(keys,eff.key,'— pick target —')+'</select>';
    var value='';
    if(DAL.effNeedsValue(eff)) value='<input class="form-input" data-item-use-field="value"'+attrs+' value="'+DAL.escapeHtml(String(eff.value==null?'':eff.value))+'" placeholder="'+(kind==='inventory'?'quantity':'value')+'">';
    if(kind==='stat'&&eff.op==='copy') value='<select class="form-select" data-item-use-field="valueStatKey"'+attrs+'>'+DAL.rpgOptions(lists.stats,eff.valueStatKey,'— source stat —')+'</select>';
    return '<div class="rpg-use-effect"><select class="form-select" data-item-use-field="type"'+attrs+'>'+DAL.rpgOptions(DAL.EFFECT_TYPES,kind)+'</select>'+keyField+'<select class="form-select" data-item-use-field="op"'+attrs+'>'+DAL.rpgOptions(DAL.EFFECT_OPS[kind]||DAL.EFFECT_OPS.stat,eff.op)+'</select>'+value+'<button class="btn sm danger" data-action="item-delete-use-effect"'+attrs+'>×</button></div>';
  };
  var priorPanels=DAL.renderPlaytestPanels;
  DAL.renderPlaytestPanels=function(adv){
    var html=priorPanels(adv), usable=DAL.rpg.inventoryRows(DAL.playtestState,adv).filter(function(row){ var item=DAL.rpg.itemDef(adv,row.key); return item&&item.consumable; });
    if(usable.length){ html += DAL.panel('rpg-usable-items','Usable items',usable.map(function(row){ return '<div class="playtest-item"><span>'+DAL.escapeHtml(row.name)+(row.count>1?' ×'+row.count:'')+'</span><button class="btn sm" data-action="pt-use" data-item="'+DAL.escapeHtml(row.key)+("\">"+DAL.uiLabel("ui_Use_c36d819","Use")+"</button></div>"); }).join(''),{defaultOpen:true,badge:usable.length}); }
    return html;
  };
  document.addEventListener('input',function(e){
    var el=e.target; if(!el.hasAttribute('data-item-use-field')) return;
    var p=DAL.state.projects[DAL.currentProjectId], a=DAL.ensureAdventure(p), item=a.items[parseInt(el.getAttribute('data-item-idx'))], eff=item&&(item.useEffects||[])[parseInt(el.getAttribute('data-use-eff-idx'))];
    if(eff){ var f=el.getAttribute('data-item-use-field'); eff[f]=el.value; DAL.saveState(); }
  });
  document.addEventListener('change',function(e){
    var el=e.target; if(!el.hasAttribute('data-item-use-field')) return;
    var p=DAL.state.projects[DAL.currentProjectId], a=DAL.ensureAdventure(p), item=a.items[parseInt(el.getAttribute('data-item-idx'))], eff=item&&(item.useEffects||[])[parseInt(el.getAttribute('data-use-eff-idx'))];
    if(!eff) return; var f=el.getAttribute('data-item-use-field');
    if(f==='type'){ var fresh=DAL.effectDefaults(el.value); Object.keys(eff).forEach(function(k){ delete eff[k]; }); Object.keys(fresh).forEach(function(k){ eff[k]=fresh[k]; }); }
    else eff[f]=el.value;
    DAL.saveState(); DAL.render();
  });
})();

/* SugarCube can host ordinary browser JavaScript. Rather than approximating a
   second rule system with macros, this export embeds the same small engine and
   UI used by the standalone export. Gear definitions, stack limits, clamping,
   ending rules and visit counts therefore remain exact. */
(function(){

  /* Both exports need the same payload, and both need asset bytes read out of
     IndexedDB first, which is why they resolve a promise rather than returning a
     string. Callers get the file plus a report of anything unreadable, so an
     export never claims success while quietly shipping a blank picture. */
  function exportData(proj){
    var adv = DAL.ensureAdventure(proj);
    DAL.ensureAssets(proj);
    return DAL.collectExportAssets(proj).then(function(res){
      return {
        data: {
          name: proj.name, startNodeId: adv.startNodeId, nodes: adv.nodes,
          stats: adv.stats, traits: adv.traits, items: adv.items,
          gearSlots: adv.gearSlots, rules: adv.rules,
          assets: res.assets,
          hasAudio: DAL.exportHasAudio(proj, adv),
          narrate: !!proj.audio.ttsEnabled,
          ttsRate: proj.audio.ttsRate, ttsPitch: proj.audio.ttsPitch,
          ambientVolume: proj.audio.ambientVolume, effectVolume:proj.audio.effectVolume, voiceVolume: proj.audio.voiceVolume
        },
        missing: res.missing,
        bytes: res.bytes
      };
    });
  }

  DAL.exportPlayableHTML = function(proj){
    return exportData(proj).then(function(out){
      var content = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+DAL.escapeHtml(proj.name||'Adventure')+'</title><style>'+DAL.exportedGameCSS()+'</style></head><body><div id="game"></div><script>\nvar DATA='+DAL.scriptSafeJSON(out.data)+';\n'+DAL.rpg.engineSource()+'('+DAL.exportedGameUI.toString()+')();\n<\/script></body></html>';
      return { content: content, missing: out.missing, bytes: out.bytes };
    });
  };

  DAL.exportTwee = function(proj){
    return exportData(proj).then(function(out){
      var css = DAL.exportedGameCSS();
      var content = [':: StoryTitle',proj.name||'Adventure','', ':: StoryData','{"format":"SugarCube","format-version":"2.36.1"}','', ':: StoryStylesheet [stylesheet]',css,'', ':: StoryJavaScript [script]','setup.DAL_DATA='+DAL.scriptSafeJSON(out.data)+';\n'+DAL.rpg.engineSource(),'', ':: Start','<div id="game"></div>','<<script>>','var DATA=setup.DAL_DATA;','('+DAL.exportedGameUI.toString()+')();','<</script>>','', ':: Export Notes [nobr]','This SugarCube export embeds Draft A Lore’s adventure runtime rather than translating rules into a partial macro set. Authored gear slots and restrictions, item stack limits, carrying capacity, stat clamping, consumables, run-ending rules, scene artwork, bound audio, narration and visit counts play exactly as in the app.'].join('\n');
      return { content: content, missing: out.missing, bytes: out.bytes };
    });
  };

  /* One place decides how an export reports itself, so the two download actions
     cannot drift into describing the same outcome differently. */
  DAL.reportExport = function(out, label){
    if(out.missing && out.missing.length){
      DAL.toast(label + ', but ' + out.missing.length + ' asset' + (out.missing.length === 1 ? '' : 's') +
        ' could not be read and will be missing: ' + out.missing.join(', '), 'error');
      return;
    }
    DAL.toast(label + (out.bytes ? ' \u2014 ' + DAL.formatBytes(out.bytes) + ' of artwork and audio travelled with it.' : '.'), 'success');
  };

})();
