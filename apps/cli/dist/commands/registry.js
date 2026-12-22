export const registryCommand = {
    command: 'registry',
    state: 'wired',
    local: (args, context) => {
        if (args[0] === 'rebuild')
            return null;
        if (args[0] === 'alias-history' && args[1] && !args[1].startsWith('--'))
            return null;
        if (args[0] === 'alias-set' && args[1] && !args[1].startsWith('--') && /^sha256:[0-9a-f]{64}$/.test(args[2] ?? ''))
            return null;
        if (args[0] === 'alias-set') {
            console.error(`error: ${context.command} registry alias-set needs an alias and a sha256: ref, such as the agent_ref ${context.command} publish --json prints.`);
            return 1;
        }
        console.error(`error: ${context.command} registry needs an operation: rebuild, alias-set <alias> <ref>, or alias-history <alias>.`);
        return 1;
    },
    async remote(client, args) {
        const json = args.includes('--json');
        if (args[0] === 'rebuild') {
            const outcome = await client.rebuildRegistry();
            if (json) {
                console.log(JSON.stringify(outcome, null, 2));
                return 0;
            }
            console.log(`rebuilt ${outcome.names} names from ${outcome.publications} publications; ` +
                (outcome.equal ? 'the projection already matched its records' : 'the projection was restored from its records'));
            return 0;
        }
        if (args[0] === 'alias-set') {
            const moved = await client.setRegistryAlias({ alias: args[1], content_ref: args[2] });
            if (json) {
                console.log(JSON.stringify(moved, null, 2));
                return 0;
            }
            console.log(`${moved.alias} now names ${moved.content_ref}`);
            return 0;
        }
        const history = await client.registryAliasHistory(args[1]);
        if (json) {
            console.log(JSON.stringify(history, null, 2));
            return 0;
        }
        if (history.entries.length === 0) {
            console.log(`${history.alias} has never moved in this registry`);
            return 0;
        }
        for (const entry of history.entries)
            console.log(`${entry.moved_at}  ${entry.content_ref}  by ${entry.actor}`);
        return 0;
    },
};
