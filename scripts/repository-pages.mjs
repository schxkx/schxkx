/** Read additional public repository pages so the star total is not capped at 100 repositories. */
const query = `
query($login: String!, $cursor: String!) {
  user(login: $login) {
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER, first: 100, after: $cursor, orderBy: {field: NAME, direction: ASC}) {
      nodes { stargazerCount nameWithOwner }
      pageInfo { hasNextPage endCursor }
    }
  }
}`;
export async function collectRepositoryNodes(firstPage, login, request) {
  const result = [], seenRepos = new Set(), seenCursors = new Set();
  let page = firstPage;
  while (true) {
    if (!Array.isArray(page?.nodes) || typeof page.pageInfo?.hasNextPage !== 'boolean') {
      throw new Error('Invalid GitHub repository page');
    }
    for (const repo of page.nodes) {
      if (typeof repo?.nameWithOwner !== 'string' || !repo.nameWithOwner) throw new Error('Invalid repository name');
      if (seenRepos.has(repo.nameWithOwner)) throw new Error('Duplicate repository in pagination; retry refresh');
      seenRepos.add(repo.nameWithOwner);
      result.push(repo);
    }
    if (!page.pageInfo.hasNextPage) return result;
    const cursor = page.pageInfo.endCursor;
    if (typeof cursor !== 'string' || !cursor || seenCursors.has(cursor)) throw new Error('Invalid or repeated repository cursor');
    seenCursors.add(cursor);
    const data = await request({ query, variables: { login, cursor } });
    page = data.user?.repositories;
  }
}
