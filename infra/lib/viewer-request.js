// CloudFront Functions runtime is JS only (not TypeScript).
// Generated: npm run compose-viewer-request (after gatsby build).
var BLOG_REDIRECT_SLUG_MAP = {"ADF-App":1,"ADF-App-eng":1,"Alfresco-K8S-Fargate":1,"Erste-Woche-Object":1,"First-Week-Object":1,"Object-CH":1,"Object-CH-eng":1,"ab-picturer":1,"alf-acs-aps":1,"alf-acs-aps-eng":1,"alf-acs-aps-integration":1,"alf-acs-aps-integration-eng":1,"alf-backup":1,"alf-cdk":1,"alf-cdk-eng":1,"alf-go-bart":1,"alf-hackathon":1,"alf-hackathon-after":1,"alf-hackathon-danach":1,"alf-hackathon-eng":1,"alf-lets-encrypt":1,"alf-lets-encrypt-eng":1,"alf-ocr-eng":1,"alf-provisioner":1,"alf-provisioner-eng":1,"alf-sinadura":1,"alf-sinadura-eng":1,"alfresco-docker-installer":1,"alfresco-docker-installer-eng":1,"alps-cdk":1,"alps-cdk-eng":1,"alps-unified":1,"alps-unified-eng":1,"amplify-permission":1,"amplify-permission-eng":1,"arcbot":1,"arcbot-eng":1,"aws-agentcore":1,"aws-agentcore-marketing":1,"aws-ai-json":1,"aws-architect-professional-2019-preparation":1,"aws-bedrock-unit-testing":1,"aws-bedrock-update":1,"aws-bedrock-validation":1,"aws-builder":1,"aws-builder-eng":1,"aws-cert":1,"aws-cert-recert":1,"aws-deploy-cfn-with-lambda":1,"aws-deploy-cfn-with-lambda-eng":1,"aws-esc":1,"aws-esc-de":1,"aws-mcp-bedrock":1,"aws-mcp-listings":1,"aws-opentelemetry":1,"aws-powertools":1,"aws-reinvent-2026-first-time":1,"aws-reinvent-2026-first-time-de":1,"aws-spring":1,"aws-sst-cdk-to-tf":1,"aws-superwerker":1,"aws-superwerker-eng":1,"aws-ug":1,"cdk-amplify-runtime-config":1,"cdk-amplify-runtime-config-eng":1,"cdk-appsync":1,"cdk-appsync-eng":1,"cdk-bitbucket-pipeline":1,"cdk-bitbucket-pipeline-2":1,"cdk-bitbucket-pipeline-2-eng":1,"cdk-bitbucket-pipeline-eng":1,"cdk-cognito":1,"cdk-cognito-eng":1,"cdk-construct-checker":1,"cdk-construct-checker-eng":1,"cdk-cost-spikes":1,"cdk-ddb-quicksight":1,"cdk-ddb-quicksight-2":1,"cdk-ddb-quicksight-2-eng":1,"cdk-ddb-quicksight-eng":1,"cdk-dia":1,"cdk-dia-eng":1,"cdk-eventbridge":1,"cdk-eventbridge-eng":1,"cdk-example":1,"cdk-example-eng":1,"cdk-lambda":1,"cdk-lambda-edge":1,"cdk-lambda-edge-eng":1,"cdk-lambda-eng":1,"cdk-lambda-timeout":1,"cdk-lambda-timeout-eng":1,"cdk-multistack":1,"cdk-multistack-eng":1,"cdk-pipeline-lib":1,"cdk-pipeline-lib-eng":1,"cdk-platform-api-gw":1,"cdk-platform-api-gw-eng":1,"cdk-platform-frontend":1,"cdk-platform-frontend-eng":1,"cdk-private-assets":1,"cdk-private-assets-eng":1,"cdk-replace-amplify-pull":1,"cdk-solutions-constructs":1,"cdk-solutions-constructs-2":1,"cdk-solutions-constructs-2-eng":1,"cdk-solutions-constructs-eng":1,"cdk-swagger":1,"cdk-swagger-eng":1,"cdktf-lambda":1,"cdktf-lambda-eng":1,"chatgpt-ads-learnings":1,"chatgpt-ads-learnings-de":1,"chatsindex":1,"chatsindex-eng":1,"contact":1,"develup-zukunftszentrum-de":1,"dynamodb-to-s3":1,"dynamodb-to-s3-eng":1,"engineer-your-future":1,"eyf-podcast":1,"first-week-xw":1,"first-week-xw-eng":1,"freelance":1,"github-scrum":1,"github-scrum-eng":1,"hallocasa":1,"hanseatic-hackathon-2026":1,"hanseatic-hackathon-2026-de":1,"hetzner-eu-production":1,"hetzner-eu-production-de":1,"hetzner-self-hosted-insights":1,"hetzner-self-hosted-insights-de":1,"json2csv":1,"langchain":1,"lokale-ki-eu-modelle-de":1,"lovable-hetzner-germany":1,"lovable-hetzner-germany-de":1,"newsletter":1,"newsletter-16":1,"newsletter-17":1,"newsletter-18":1,"newsletter-19":1,"newsletter-20":1,"newsletter-21":1,"newsletter-22":1,"newsletter-23":1,"newsletter-24":1,"newsletter-25":1,"newsletter-26":1,"newsletter-27":1,"newsletter-28":1,"newsletter-29":1,"newsletter-30":1,"newsletter-31":1,"newsletter-32":1,"newsletter-34":1,"newsletter-47":1,"ninox-mvp":1,"ninox-mvp-eng":1,"nodered":1,"nodered-eng":1,"openapi-server":1,"openapi-server-eng":1,"openclaw-de":1,"openclaw-eng":1,"openclaw-security-eng":1,"openclaw-sicherheit-de":1,"openclaw-three-months-later":1,"openclaw-three-months-later-de":1,"opennext-cdk":1,"opennext-cdk-de":1,"optimised-fasting":1,"optimised-fasting-eng":1,"peachbase-global-brain":1,"pipeline-testing":1,"pipeline-testing-eng":1,"projects":1,"projects-ger":1,"projen":1,"projen-eng":1,"prowler-academy-de":1,"prowler-academy-eng":1,"prowler-ami":1,"prowler-ami-eng":1,"prowler-cdk":1,"prowler-cdk-eng":1,"prowler-landing":1,"prowler-reinvent-2026":1,"prowler-reinvent-2026-de":1,"qs-constructs":1,"qs-constructs-eng":1,"rasp4":1,"rasp4-eng":1,"rc3":1,"rc3-eng":1,"sdk-org":1,"sdk-org-eng":1,"serverless":1,"serverless-eng":1,"serverlessdays-milano-2026":1,"serverlessdays-milano-2026-slides":1,"serverlessdays-milano-2026-slides-de":1,"sistrix-mcp-hallocasa-seo":1,"sistrix-mcp-hallocasa-seo-de":1,"site-intro":1,"site-intro-de":1,"smart-home":1,"smart-home-de":1,"sst-nextjs-s3-picture-uploader":1,"start-script":1,"start-script-eng":1,"strands-sdk":1,"t3-stack":1,"t3-stack-mvp":1,"tf-pipeline":1,"tf-pipeline-eng":1,"thankful":1,"thankful-2021":1,"thankful-2021-eng":1,"thankful-eng":1,"thx":1,"trading212":1,"trading212-eng":1,"waterfasting":1,"wordpress-with-docker":1,"wordpress-with-docker-eng":1,"wp-post-automation-cdk":1,"wp-post-automation-cdk-eng":1}

async function handler(event) {
 var request = event.request
 var host = (request.headers.host && request.headers.host.value) || ""
 var uri = request.uri
 var qs = queryString(request.querystring)

 if (host === "www.martinmueller.dev") {
  return redirect("https://martinmueller.dev" + uri + qs)
 }

 if (uri === "/agency" || uri === "/agency/") {
  return redirect("https://martinmueller.dev/one-man-agency/")
 }

 var training = trainingRedirect(uri)
 if (training) return redirect("https://martinmueller.dev" + training + qs)

 var blog = blogRedirect(uri)
 if (blog) return redirect("https://martinmueller.dev" + blog + qs)

 if (uri === "/sitemap.xml" || uri === "/sitemap.xml/") {
  request.uri = "/sitemap.xml/sitemap-index.xml"
  return request
 }

 if (uri.indexOf("/api/") === 0) {
  return request
 }

 if (uri.endsWith("/")) {
  request.uri = uri + "index.html"
 } else if (uri.indexOf(".") === -1) {
  request.uri = uri + "/index.html"
 }

 return request
}

function blogRedirect(uri) {
 if (!uri || uri.indexOf("/blog/") === 0) return ""

 var pathOnly = uri.split("?")[0]
 var segments = pathOnly.split("/").filter(Boolean)
 if (!segments.length) return ""

 // /slug/index.html is the page, not a file to keep at the root.
 if (segments[segments.length - 1] === "index.html") segments.pop()
 if (!segments.length) return ""

 var slug = segments[0]
 if (!BLOG_REDIRECT_SLUG_MAP[slug]) return ""

 // Thumbs and in-post icons still live at /<slug>/file.ext.
 for (var i = 1; i < segments.length; i++) {
  if (segments[i].indexOf(".") !== -1) return ""
 }

 return withSlash("/blog/" + segments.join("/"))
}

function queryString(qs) {
 var keys = Object.keys(qs)
 if (!keys.length) return ""
 var parts = []
 for (var i = 0; i < keys.length; i++) {
  var key = keys[i]
  var entry = qs[key]
  var values =
   entry.multiValue && entry.multiValue.length
    ? entry.multiValue.map(function (v) {
       return v.value
      })
    : [entry.value]
  for (var j = 0; j < values.length; j++) {
   parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(values[j]))
  }
 }
 return "?" + parts.join("&")
}

function withSlash(path) {
 if (path.charAt(path.length - 1) === "/") return path
 return path + "/"
}

function trainingRedirect(uri) {
 if (
  uri === "/courses/waitlist-thank-you" ||
  uri === "/courses/waitlist-thank-you/"
 ) {
  return "/trainings/"
 }
 if (
  uri === "/courses-de/waitlist-thank-you" ||
  uri === "/courses-de/waitlist-thank-you/"
 ) {
  return "/trainings-de/"
 }
 if (uri === "/courses" || uri === "/courses/") return "/trainings/"
 if (uri === "/courses-de" || uri === "/courses-de/") return "/trainings-de/"
 if (uri.indexOf("/courses/") === 0 && uri.indexOf(".") === -1) {
  return withSlash("/trainings/" + uri.slice("/courses/".length))
 }
 if (uri.indexOf("/courses-de/") === 0 && uri.indexOf(".") === -1) {
  return withSlash("/trainings-de/" + uri.slice("/courses-de/".length))
 }
 return ""
}

function redirect(location) {
 return {
  statusCode: 301,
  statusDescription: "Moved Permanently",
  headers: {
   location: { value: location },
  },
 }
}
