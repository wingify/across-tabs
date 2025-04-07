var newTab,
  i = 0;
var postMessageEvents = [],
  allTabs = [],
  openedTabs = [],
  closedTabs = [];

function openNewTab(ev) {
  var config = {
    url: 'http://localhost:3000/example/vanilla-js/child.html',
    windowName: 'Child - ' + ++i,
    windowFeatures: ''
  };
  parent.openNewTab(config);
}

function closeAllTabs() {
  parent.closeAllTabs();
  showList();
}

function closeTab(id) {
  parent.closeTab(id);
  showList();
}

function broadCastTo(id) {
  parent.broadCastTo(id, 'Message from parent to tab: ' + id);
}

function broadCastAll() {
  parent.broadCastAll('Broadcasted message from parent to ALL tabs');
}

function showPMList() {
  var list = '';
  
  for (var i = postMessageEvents.length - 1; i >= 0; i--) {
    var event = postMessageEvents[i];
    var badge, message;
    
    if (event.type === 'custom') {
      badge = '<span class="badge badge-active">Message</span>';
      message = '<strong>' + event.id + '</strong>: ' + event.msg;
    } else if (event.type === 'open') {
      badge = '<span class="badge badge-open">Opened</span>';
      message = '<strong>' + event.id + '</strong> (' + event.windowName + ')';
    } else if (event.type === 'close') {
      badge = '<span class="badge badge-closed">Closed</span>';
      message = '<strong>' + event.id + '</strong> (' + event.windowName + ')';
    }
    
    list += '<div class="message-item">' + badge + ' ' + message + '</div>';
  }

  document.getElementById('pm-list').innerHTML = list || '<div class="message-item">No messages yet</div>';
}

function onChildDisconnect(data) {
  data.type = 'close';
  postMessageEvents.push(data);
  showPMList();
}

function onHandshakeCallback(data) {
  data.type = 'open';
  postMessageEvents.push(data);
  showPMList();
}

function onChildCommunication(data) {
  data.type = 'custom';
  postMessageEvents.push(data);
  showPMList();
}

function showList() {
  (allTabs = parent.getAllTabs()), (openedTabs = parent.getOpenedTabs()), (closedTabs = parent.getClosedTabs());

  const mainContent = document.getElementById('main-content');
  
  if (allTabs && allTabs.length > 0) {
    mainContent.style.display = 'grid';
  } else {
    mainContent.style.display = 'none';
  }

  var allTabsList = '',
    openedTabsList = '',
    closedTabsList = '',
    btnGroup = '';

  // Generate all tabs list
  if (allTabs.length > 0) {
    for (var i = 0; i < allTabs.length; i++) {
      var tab = allTabs[i];
      var statusBadge = tab.status === 'open' ? 
        '<span class="badge badge-open">Open</span>' : 
        '<span class="badge badge-closed">Closed</span>';
        
      allTabsList += `
        <div class="tab-item">
          <div class="tab-row">
            <span class="tab-label">Name:</span>
            <span class="text-info">${tab.windowName}</span>
          </div>
          <div class="tab-row">
            <span class="tab-label">ID:</span>
            <span class="text-info">${tab.id}</span>
          </div>
          <div class="tab-row">
            <span class="tab-label">Status:</span>
            ${statusBadge}
          </div>
        </div>
      `;
    }
  } else {
    allTabsList = '<div class="tab-item">No tabs found.</div>';
  }

  // Generate opened tabs list
  if (openedTabs.length > 0) {
    for (var i = 0; i < openedTabs.length; i++) {
      var tab = openedTabs[i];
      openedTabsList += `
        <div class="tab-item">
          <div class="tab-row">
            <span class="tab-label">Name:</span>
            <span class="text-info">${tab.windowName}</span>
          </div>
          <div class="tab-row">
            <span class="tab-label">ID:</span>
            <span class="text-info">${tab.id}</span>
          </div>
          <div class="tab-actions">
            <button class="btn btn-success" onclick="broadCastTo('${tab.id}')">
              Send Message
            </button>
            <button class="btn btn-danger" onclick="closeTab('${tab.id}')">
              Close Tab
            </button>
          </div>
        </div>
      `;
    }
    
    btnGroup = `
      <button class="btn btn-success" onclick="broadCastAll()">Send To All Tabs</button>
      <button class="btn btn-danger" onclick="closeAllTabs()">Close All Tabs</button>
    `;
  } else {
    openedTabsList = '<div class="tab-item">No opened tabs found.</div>';
  }

  // Generate closed tabs list
  if (closedTabs.length > 0) {
    for (var i = 0; i < closedTabs.length; i++) {
      var tab = closedTabs[i];
      closedTabsList += `
        <div class="tab-item">
          <div class="tab-row">
            <span class="tab-label">Name:</span>
            <span class="text-info">${tab.windowName}</span>
          </div>
          <div class="tab-row">
            <span class="tab-label">ID:</span>
            <span class="text-info">${tab.id}</span>
          </div>
          <div class="tab-row">
            <span class="tab-label">Status:</span>
            <span class="badge badge-closed">Closed</span>
          </div>
        </div>
      `;
    }
  } else {
    closedTabsList = '<div class="tab-item">No closed tabs.</div>';
  }

  document.getElementById('all-tabs-list').innerHTML = allTabsList;
  document.getElementById('opened-tabs-list').innerHTML = openedTabsList;
  document.getElementById('closed-tabs-list').innerHTML = closedTabsList;
  document.getElementById('btn-group').innerHTML = btnGroup;
}

var parent = new AcrossTabs.default.Parent({
  onHandshakeCallback: onHandshakeCallback,
  onChildCommunication: onChildCommunication,
  onPollingCallback: showList,
  onChildDisconnect: onChildDisconnect
});