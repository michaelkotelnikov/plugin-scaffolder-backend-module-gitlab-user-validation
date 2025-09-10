import { createTemplateAction } from '@backstage/plugin-scaffolder-node';

/**
 * Creates an `acme:example` Scaffolder action.
 *
 * @remarks
 *
 * See {@link https://example.com} for more information.
 *
 * @public
 */
export function createExampleAction() {
  // For more information on how to define custom actions, see
  //   https://backstage.io/docs/features/software-templates/writing-custom-actions
  return createTemplateAction({
    id: 'acme:example',
    description: 'Runs an example action',
    schema: {
      input: {
        repoUrl: z =>
          z.string({
            description:
              "This is a repository URL",
          }),
        token: z =>
          z.string({
            description:
              "This is a GitLab access token with 'api' scope",
          }),
      },
    },
    async handler(ctx) {
      ctx.logger.info(
        `Running user validation template for repository: ${ctx.input.repoUrl}`,
      );

      const [gitlabHost, query] = ctx.input.repoUrl.split('?');
      if (!query) {
        throw new Error(`Invalid repoUrl format. Expected "host?owner=<group>&repo=<name>", got: ${ctx.input.repoUrl}`);
      }

      const params = new URLSearchParams(query);
      const groupPath = params.get('owner');
      const projectName = params.get('repo');
      if (!groupPath || !projectName) {
        throw new Error('Repository owner or name missing in repoUrl.');
      }

      const encodedGroup = encodeURIComponent(groupPath);
      const currentUserUrl = `https://${gitlabHost}/api/v4/user`;
      const groupMembersUrl = `https://${gitlabHost}/api/v4/groups/${encodedGroup}/members`;

      try {
        const userRes = await fetch(currentUserUrl, { 
          headers: { 'PRIVATE-TOKEN': ctx.input.token } 
        });
        if (!userRes.ok) {
          throw new Error(`Failed to fetch current user info from GitLab: ${userRes.status} ${userRes.statusText}`);
        }
        const currentUser = await userRes.json();
        const userId = currentUser.id;
        const membersRes = await fetch(`${groupMembersUrl}?per_page=100&query=${currentUser.username}`, {
          headers: { 'PRIVATE-TOKEN': ctx.input.token }
        });
        if (!membersRes.ok) {
          throw new Error(`You are not a member of the GitLab group "${groupPath}".`);
        }
        const members = await membersRes.json();
        const isMember = members.some((m: any) => m.id === userId);
        if (!isMember) {
          throw new Error(`You are not a member of the GitLab group "${groupPath}".`);
        }
        ctx.logger.info(`User ${currentUser.username} is a member of group ${groupPath}. Validation passed.`);
      } catch (err: any) {
        ctx.logger.error(err.message);
        throw err;
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    },
  });
}
