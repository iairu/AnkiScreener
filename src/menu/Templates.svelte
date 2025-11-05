<script>
    import { templates, saveTemplate, deleteTemplate, isQAmode, QAaffixes, setQAaffixes, groups, modifySelection } from "../store";

    let templateName = "";
    let showSaveDialog = false;

    function handleSaveTemplate() {
        if (!templateName.trim()) {
            alert('Please enter a template name');
            return;
        }

        let template = {};
        if ($isQAmode) {
            template = {
                type: 'qa',
                question: {
                    prefix: $QAaffixes.question.prefix,
                    suffix: $QAaffixes.question.suffix
                },
                answer: {
                    prefix: $QAaffixes.answer.prefix,
                    suffix: $QAaffixes.answer.suffix
                }
            };
        } else {
            // Save from first group if exists
            if ($groups.length > 0) {
                template = {
                    type: 'group',
                    prefix: $groups[0].prefix,
                    suffix: $groups[0].suffix
                };
            }
        }

        saveTemplate(templateName, template);
        templateName = "";
        showSaveDialog = false;
    }

    function loadTemplate(template) {
        if (template.type === 'qa' && $isQAmode) {
            setQAaffixes({
                question: { prefix: template.question.prefix, suffix: template.question.suffix },
                answer: { prefix: template.answer.prefix, suffix: template.answer.suffix }
            });
        } else if (template.type === 'group' && !$isQAmode) {
            // Apply to all groups
            $groups.forEach((_, index) => {
                modifySelection(true, index, {
                    prefix: template.prefix,
                    suffix: template.suffix
                });
            });
        }
    }

    function handleDelete(name) {
        if (confirm(`Delete template "${name}"?`)) {
            deleteTemplate(name);
        }
    }
</script>

<style lang="scss">
    .templates {
        .template-header {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;

            button {
                flex: 1;
                padding: 6px 10px;
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 6px;
                color: white;
                font-size: 12px;
                cursor: pointer;
                transition: all 0.2s ease;

                &:hover {
                    background: rgba(255, 255, 255, 0.2);
                }
            }
        }

        .save-dialog {
            padding: 12px;
            background: rgba(0, 0, 0, 0.2);
            border-radius: 8px;
            margin-bottom: 8px;

            input {
                width: 100%;
                background: rgba(255, 255, 255, 0.15);
                border: 1px solid rgba(255, 255, 255, 0.25);
                color: white;
                padding: 6px 10px;
                border-radius: 6px;
                font-size: 13px;
                margin-bottom: 8px;

                &::placeholder {
                    color: rgba(255, 255, 255, 0.6);
                }
            }

            .dialog-buttons {
                display: flex;
                gap: 8px;

                button {
                    flex: 1;
                    padding: 6px;
                    border-radius: 6px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                    cursor: pointer;
                    font-size: 12px;

                    &:hover {
                        background: rgba(255, 255, 255, 0.2);
                    }

                    &.cancel {
                        background: rgba(231, 76, 60, 0.2);
                        border-color: rgba(231, 76, 60, 0.4);
                    }
                }
            }
        }

        .template-list {
            max-height: 200px;
            overflow-y: auto;

            .template-item {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px;
                background: rgba(0, 0, 0, 0.15);
                border-radius: 6px;
                margin-bottom: 6px;
                font-size: 12px;

                .template-info {
                    flex: 1;

                    .template-name {
                        font-weight: 600;
                        margin-bottom: 2px;
                    }

                    .template-type {
                        opacity: 0.8;
                        font-size: 11px;
                    }
                }

                .template-actions {
                    display: flex;
                    gap: 4px;

                    button {
                        padding: 4px 8px;
                        background: rgba(255, 255, 255, 0.1);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        border-radius: 4px;
                        color: white;
                        font-size: 11px;
                        cursor: pointer;

                        &:hover {
                            background: rgba(255, 255, 255, 0.2);
                        }

                        &.delete {
                            background: rgba(231, 76, 60, 0.2);
                            border-color: rgba(231, 76, 60, 0.4);
                        }
                    }
                }
            }
        }

        .no-templates {
            padding: 12px;
            text-align: center;
            opacity: 0.7;
            font-size: 12px;
        }
    }
</style>

<details class="templates dimmed" open>
    <summary>💾 Templates</summary>
    <div>
        <div class="template-header">
            <button on:click={() => showSaveDialog = !showSaveDialog}>
                {showSaveDialog ? '✕ Cancel' : '+ Save Current'}
            </button>
        </div>

        {#if showSaveDialog}
        <div class="save-dialog">
            <input
                type="text"
                placeholder="Template name..."
                bind:value={templateName}
                on:keydown={(e) => e.key === 'Enter' && handleSaveTemplate()}
            />
            <div class="dialog-buttons">
                <button on:click={handleSaveTemplate}>Save</button>
                <button class="cancel" on:click={() => {showSaveDialog = false; templateName = "";}}>
                    Cancel
                </button>
            </div>
        </div>
        {/if}

        {#if $templates.length > 0}
        <div class="template-list">
            {#each $templates as template}
            <div class="template-item">
                <div class="template-info">
                    <div class="template-name">{template.name}</div>
                    <div class="template-type">{template.type === 'qa' ? 'Q&A Mode' : 'Group Mode'}</div>
                </div>
                <div class="template-actions">
                    <button on:click={() => loadTemplate(template)}>Load</button>
                    <button class="delete" on:click={() => handleDelete(template.name)}>✕</button>
                </div>
            </div>
            {/each}
        </div>
        {:else}
        <div class="no-templates">
            No saved templates
        </div>
        {/if}
    </div>
</details>
