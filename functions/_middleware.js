// www.mushroommob.org currently serves the same site as the apex.
// Cloudflare Pages _redirects cannot send one hostname to another.
// This middleware does that redirect when Pages runs Functions.
// It does not change DNS. If this project is deployed without Functions,
// the remaining step is a Bulk Redirect in the Cloudflare dashboard.

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "www.mushroommob.org") {
    url.hostname = "mushroommob.org";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
