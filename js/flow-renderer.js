(function() {
    var flowCache = Object.create(null);
    var flowLoadToken = 0;
    var activeFlowFileName = null;
    var selectOptionClass = 'group/option relative block cursor-default py-2 pr-9 pl-1 rounded-xs text-gray-900 select-none focus:bg-emerald-600/10 focus:text-gray-900 focus:outline-hidden transition-all transition-discrete';
    var selectOptionLabelClass = 'ml-3 block truncate font-normal group-aria-selected/option:font-semibold';
    var selectOptionCheckClass = 'absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600 group-not-aria-selected/option:hidden group-focus/option:text-emerald-600 in-[el-selectedcontent]:hidden';
    var checkIconSvg = '<svg viewBox="0 0 20 20" fill="currentColor" data-slot="icon" aria-hidden="true" class="size-5"><path d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clip-rule="evenodd" fill-rule="evenodd" /></svg>';

    function createElement(tagName, className) {
        var element = document.createElement(tagName);

        if (className)
            element.className = className;

        return element;
    }

    function getFlowFiles() {
        var files = Array.isArray(window.flowFiles) ? window.flowFiles : [];
        var normalized = files
            .filter(function(fileName) {
                return typeof fileName === 'string' && fileName.trim();
            })
            .map(function(fileName) {
                return fileName.trim();
            });

        return normalized.length ? normalized : ['nodes_1.json'];
    }

    function getChildren(node) {
        return Array.isArray(node.children) ? node.children : [];
    }

    function normalizeFlowNodeIds(flow) {
        var nextId = 0;
        var normalizedFlow = {};

        if (!flow || !flow.root)
            return flow;

        Object.keys(flow).forEach(function(key) {
            if (key !== 'root')
                normalizedFlow[key] = flow[key];
        });

        function normalizeNode(node) {
            var normalizedNode = {};

            Object.keys(node).forEach(function(key) {
                if (key !== 'id' && key !== 'children')
                    normalizedNode[key] = node[key];
            });

            normalizedNode.id = nextId;
            nextId += 1;
            normalizedNode.children = getChildren(node).map(normalizeNode);

            return normalizedNode;
        }

        normalizedFlow.root = normalizeNode(flow.root);

        return normalizedFlow;
    }

    function fetchFlow(fileName) {
        if (flowCache[fileName])
            return Promise.resolve(flowCache[fileName]);

        return fetch(fileName, { cache: 'no-cache' })
            .then(function(response) {
                if (!response.ok)
                    throw new Error(fileName + ' returned HTTP ' + response.status);

                return response.json();
            })
            .then(function(flow) {
                var normalizedFlow = normalizeFlowNodeIds(flow);

                flowCache[fileName] = normalizedFlow;
                return normalizedFlow;
            });
    }

    function setNodeDataset(element, node, parentId, nextSiblingId) {
        var children = getChildren(node);

        element.id = 'node_' + node.id;
        element.className = 'window hidden';
        element.dataset.id = String(node.id);
        element.dataset.parent = parentId === null || typeof parentId === 'undefined' ? '' : String(parentId);
        element.dataset.firstChild = children.length ? String(children[0].id) : '';
        element.dataset.nextSibling = nextSiblingId === null || typeof nextSiblingId === 'undefined' ? '' : String(nextSiblingId);
    }

    function getImageSources(node) {
        var image = node.image;

        if (Array.isArray(image)) {
            return image
                .filter(function(imageSource) {
                    return typeof imageSource === 'string' && imageSource.trim();
                })
                .map(function(imageSource) {
                    return imageSource.trim();
                });
        }

        if (typeof image === 'string' && image.trim())
            return [image.trim()];

        return [];
    }

    function createImageLink(imageSource) {
        var link = document.createElement('a');
        var image = createElement('img', 'outline-2 outline-white rounded-xs shadow-black/10 shadow-lg');

        link.href = imageSource;
        link.setAttribute('data-fancybox', '');
        image.src = imageSource;

        link.appendChild(image);

        return link;
    }

    function getStepInfo(step) {
        var stepNumber = Number(step);

        if (stepNumber === 0)
            return { activeDots: 0, label: 'Backlog' };

        if (stepNumber === 1)
            return { activeDots: 1, label: 'Design' };

        if (stepNumber === 2)
            return { activeDots: 2, label: 'Desenvolvimento' };

        if (stepNumber === 3)
            return { activeDots: 3, label: 'Produção' };

        return null;
    }

    function createStepIndicator(step) {
        var stepInfo = getStepInfo(step);
        var screenId = createElement('div', 'flex flex-row gap-[8px] items-center');
        var label = createElement('span', 'text-xs text-black/50 grow');

        if (!stepInfo)
            return null;


        for (var dotIndex = 0; dotIndex <= 3; dotIndex += 1) {
            var dotClass = dotIndex <= stepInfo.activeDots ? 'bg-emerald-500' : 'bg-transparent';
            screenId.appendChild(createElement('div', dotClass + ' w-1 h-2 outline-2 outline-white rounded-[1px]'));
        }

        label.textContent = stepInfo.label;
        screenId.appendChild(label);

        return screenId;
    }

    function createScreenContent(node) {
        var card = createElement('div', 'p-6 bg-black/5 rounded-md outline-2 outline-[#cccccc]');
        var title = createElement('p', 'text-sm');
        var details = createElement('div', 'pt-4 flex flex-col gap-4');
        var screenId = createStepIndicator(node.step);
        var imageSources = getImageSources(node);

        title.textContent = node.title || '';

        if (screenId)
            details.appendChild(screenId);

        imageSources.forEach(function(imageSource) {
            details.appendChild(createImageLink(imageSource));
        });
        card.appendChild(title);
        card.appendChild(details);

        return card;
    }

    function createActionContent(node) {
        var card = createElement('div', 'bg-black/5 rounded-md outline-2 outline-[#cccccc]');
        var row = createElement('div', 'flex gap-2 p-2');
        var icon = createElement('div', (node.icon || 'icon-arrow-right') + ' opacity-30');
        var title = createElement('p', 'text-sm');

        title.textContent = node.title || '';

        row.appendChild(icon);
        row.appendChild(title);
        card.appendChild(row);

        return card;
    }

    function createNodeElement(node, parentId, nextSiblingId) {
        var element = document.createElement('div');

        setNodeDataset(element, node, parentId, nextSiblingId);

        if (node.type === 'action')
            element.appendChild(createActionContent(node));
        else
            element.appendChild(createScreenContent(node));

        return element;
    }

    function renderNode(node, parentId, nextSiblingId, container) {
        var children = getChildren(node);
        var element = createNodeElement(node, parentId, nextSiblingId);

        container.appendChild(element);

        children.forEach(function(child, index) {
            var nextSibling = children[index + 1] ? children[index + 1].id : '';
            renderNode(child, node.id, nextSibling, container);
        });
    }

    function clearTree() {
        if (window.treemainPlumb) {
            if (window.treemainPlumb.detachEveryConnection)
                window.treemainPlumb.detachEveryConnection();

            if (window.treemainPlumb.deleteEveryEndpoint)
                window.treemainPlumb.deleteEveryEndpoint();
        }

        window.treemain = null;
    }

    function waitForNextFrame() {
        return new Promise(function(resolve) {
            requestAnimationFrame(function() {
                requestAnimationFrame(resolve);
            });
        });
    }

    function waitForImage(image) {
        if (!image.src || image.complete)
            return Promise.resolve();

        return new Promise(function(resolve) {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
        });
    }

    function waitForTreeImages(container) {
        var images = Array.from(container.querySelectorAll('img'));

        return Promise.all(images.map(waitForImage)).then(waitForNextFrame);
    }

    function initTree() {
        var connectorPaintStyle = {
            lineWidth: 2,
            strokeStyle: '#ccc',
            joinstyle: 'round'
        };

        var pdef = {
            DragOptions: null,
            Container: 'treemain'
        };
        var plumb = window.treemainPlumb || jsPlumb.getInstance(pdef);

        window.treemainPlumb = plumb;

        var opts = {
            prefix: 'node_',
            baseLeft: 0,
            baseTop: 0,
            nodeWidth: 100,
            hSpace: 40,
            vSpace: 0,
            imgPlus: 'tree_expand.png',
            imgMinus: 'tree_collapse.png',
            startCollapsed: true,
            progressiveExpand: true,
            sourceAnchor: [1, 0.5, 1, 0, -60, 0],
            targetAnchor: 'LeftMiddle',
            sourceEndpoint: {
                endpoint: ['Image', { url: 'tree_expand.png' }],
                cssClass: 'collapser',
                isSource: true,
                connector: ['Flowchart', { stub: [40, 60], gap: [10, 0], cornerRadius: 5, alwaysRespectStubs: false }],
                connectorStyle: connectorPaintStyle,
                enabled: false,
                maxConnections: -1,
                dragOptions: null
            },
            targetEndpoint: {
                endpoint: 'Blank',
                maxConnections: -1,
                dropOptions: null,
                enabled: false,
                isTarget: true
            },
            connectFunc: function(tree, node) {
                var cid = node.data('id');
                console.log('Connecting node ' + cid);
            }
        };

        var tree = jQuery.jsPlumbTree(plumb, opts);
        tree.init();
        window.treemain = tree;
    }

    function runTreeAction(actionName) {
        if (window.treemain && typeof window.treemain[actionName] === 'function')
            window.treemain[actionName]();
    }

    function bindTreeControls() {
        var collapseButton = document.getElementById('collapseAllNodes');
        var expandButton = document.getElementById('expandAllNodes');

        if (collapseButton)
            collapseButton.addEventListener('click', function() {
                runTreeAction('collapseAll');
            });

        if (expandButton)
            expandButton.addEventListener('click', function() {
                runTreeAction('expandAll');
            });
    }

    function bindFancybox() {
        if (window.Fancybox) {
            Fancybox.bind('[data-fancybox]', {
                hideScrollbar: false
            });
        }
    }

    function getFlowTitle(fileName, flow) {
        var loadedFlow = flow || flowCache[fileName];

        return loadedFlow && loadedFlow.flowTitle ? loadedFlow.flowTitle : fileName;
    }

    function setTreeLoading(isLoading) {
        var spinner = document.getElementById('treeLoadingSpinner');
        var container = document.getElementById('treemain');

        if (spinner)
            spinner.hidden = !isLoading;

        if (container)
            container.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    }

    function setActiveSelectItem(fileName, flow) {
        var select = document.getElementById('flowSelect');
        var selectedLabel = document.getElementById('flowSelectLabel');
        var options = document.querySelectorAll('#flowSelectOptions el-option[data-flow-file]');
        var value = String(fileName);

        if (select) {
            select.value = value;
            select.setAttribute('value', value);
        }

        if (selectedLabel)
            selectedLabel.textContent = getFlowTitle(fileName, flow);

        options.forEach(function(option) {
            var isActive = option.dataset.flowFile === value;

            if (isActive) {
                option.setAttribute('selected', '');
                option.setAttribute('aria-selected', 'true');
            }
            else {
                option.removeAttribute('selected');
                option.setAttribute('aria-selected', 'false');
            }
        });
    }

    function renderFlow(flow, fileName, token) {
        var title = document.getElementById('flowTitle');
        var container = document.getElementById('treemain');

        if (!flow || !flow.root)
            throw new Error(fileName + ' does not have a root node.');

        clearTree();
        activeFlowFileName = fileName;
        title.textContent = flow.flowTitle || '';
        container.innerHTML = '';
        renderNode(flow.root, '', '', container);
        bindFancybox();
        setActiveSelectItem(fileName, flow);

        return waitForTreeImages(container).then(function() {
            if (token !== flowLoadToken)
                return;

            initTree();
        });
    }

    function loadFlow(fileName) {
        var token = ++flowLoadToken;

        setTreeLoading(true);

        return fetchFlow(fileName)
            .then(function(flow) {
                if (token !== flowLoadToken)
                    return;

                return renderFlow(flow, fileName, token);
            })
            .then(function(result) {
                if (token === flowLoadToken)
                    setTreeLoading(false);

                return result;
            }, function(error) {
                if (token !== flowLoadToken)
                    return;

                setTreeLoading(false);
                throw error;
            });
    }

    function createSelectOption(fileName, flow) {
        var option = document.createElement('el-option');
        var row = createElement('div', 'flex items-center');
        var label = createElement('span', selectOptionLabelClass);
        var check = createElement('span', selectOptionCheckClass);
        var value = String(fileName);

        option.value = value;
        option.setAttribute('value', value);
        option.dataset.flowFile = value;
        option.className = selectOptionClass;
        label.textContent = getFlowTitle(fileName, flow);
        check.innerHTML = checkIconSvg;

        option.addEventListener('click', function() {
            if (activeFlowFileName !== fileName)
                loadFlow(fileName).catch(showLoadError);
        });

        row.appendChild(label);
        option.appendChild(row);
        option.appendChild(check);

        return option;
    }

    function renderFlowSelect(flows) {
        var select = document.getElementById('flowSelect');
        var options = document.getElementById('flowSelectOptions');

        if (!select || !options)
            return;

        options.innerHTML = '';
        flows.forEach(function(flowInfo) {
            options.appendChild(createSelectOption(flowInfo.fileName, flowInfo.flow));
        });

        select.addEventListener('change', function() {
            var fileName = select.value || select.getAttribute('value');

            if (fileName && activeFlowFileName !== fileName)
                loadFlow(fileName).catch(showLoadError);
        });
    }

    function fetchFlowInfo(fileName) {
        return fetchFlow(fileName)
            .then(function(flow) {
                return {
                    fileName: fileName,
                    flow: flow
                };
            });
    }

    function loadFlowList() {
        var flowFiles = getFlowFiles();
        var requests = flowFiles.map(fetchFlowInfo);

        return Promise.all(requests)
            .then(function(flows) {
                renderFlowSelect(flows);
                return loadFlow(flowFiles[0]);
            });
    }

    function showLoadError(error) {
        var container = document.getElementById('treemain');
        var message = createElement('p', 'text-sm text-red-700');

        console.error(error);
        setTreeLoading(false);
        clearTree();
        container.innerHTML = '';
        message.textContent = 'Nao foi possivel carregar o fluxo selecionado.';
        container.appendChild(message);
    }

    jsPlumb.ready(function() {
        bindTreeControls();
        loadFlowList().catch(showLoadError);
    });
})();
