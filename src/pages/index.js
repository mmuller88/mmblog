import React from "react"
import { Link, graphql, navigate } from "gatsby"
import "./post.css"
import Layout from "../components/layout"
import MetaTags from "../components/Metatags"
import HomeAgencyPitch from "../components/HomeAgencyPitch"
import HomeNewsBanner from "../components/HomeNewsBanner"
import HomeSiteIntro from "../components/HomeSiteIntro"
import { generateStructuredData } from "../utils/seo"
import {
 homeLangPostTag,
 readHomeLangFromWindow,
} from "../utils/homeLang"

const HOME_META = {
 en: {
  title: "Martin Mueller — AWS CDK, Serverless & GEO",
  description:
   "AWS CDK, serverless, and GEO for visibility in Google and AI answers. Field notes and consulting by Martin Mueller, AWS Solutions Architect.",
 },
 de: {
  title: "Martin Mueller — AWS CDK, Serverless & GEO",
  description:
   "AWS CDK, Serverless und GEO für Sichtbarkeit in Google und KI-Antworten. Feldnotizen und Beratung von Martin Mueller, AWS Solutions Architect.",
 },
}

export const PreviewPost = (props) => {
 //   if (!props.node) return null
 const { image } = props.node.frontmatter
 const imageSrc = image?.childImageSharp?.resize?.src || image
 return (
  <Link to={props.node.fields.slug} key={props.i} className="link">
   <div className="post-list">
    <h2 className="mb-6 font-sans text-3xl font-bold text-inherit">
     {props.node.frontmatter.title}
    </h2>
    <div className="post">
     {imageSrc && (
      <div className="flex w-full items-center justify-center">
       <img
        src={imageSrc}
        alt={props.node.frontmatter.title}
        className="h-auto w-full"
       />
      </div>
     )}
     <div>
      <span className="dark:text-gray-400">{props.node.frontmatter.date}</span>
      <p>{props.node.excerpt}</p>
     </div>
    </div>
   </div>
  </Link>
 )
}

const IndexPage = (props) => {
 const allEdges = props.data.posts.edges
 const siteUrl = props.data.site.siteMetadata.siteUrl
 const [homeLang, setHomeLangState] = React.useState(readHomeLangFromWindow)

 React.useEffect(() => {
  const sync = () => setHomeLangState(readHomeLangFromWindow())
  window.addEventListener("popstate", sync)
  return () => window.removeEventListener("popstate", sync)
 }, [])

 const setHomeLang = (next) => {
  const lang = next === "de" ? "de" : "en"
  setHomeLangState(lang)
  const params = new URLSearchParams(
   typeof window !== "undefined" ? window.location.search : ""
  )
  if (lang === "de") params.set("lang", "de")
  else params.delete("lang")
  const search = params.toString()
  navigate(search ? `/?${search}` : "/", { replace: true })
 }

 const postTag = homeLangPostTag(homeLang)
 const postList = allEdges.filter(({ node }) =>
  (node.frontmatter.tags || []).includes(postTag)
 )
 const meta = HOME_META[homeLang]

 return (
  <Layout>
   <MetaTags
    title={meta.title}
    description={meta.description}
    url={siteUrl}
    pathname="/"
    isArticle={false}
    extraJsonLd={generateStructuredData.person({
     url: siteUrl,
     description: meta.description,
    })}
   />
   <HomeSiteIntro homeLang={homeLang} onLangChange={setHomeLang} />
   <HomeNewsBanner />
   <HomeAgencyPitch homeLang={homeLang} />
   <div className="href">
    <a href={`tags/de`}>de</a>, <a href={`tags/eng`}>eng</a>,{" "}
    <a href={`tags`}>tags</a>,{" "}
    <a href={`rss.xml`} className="inline-flex items-center gap-1">
     <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
     >
      <circle cx="6.18" cy="17.82" r="2.18" />
      <path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z" />
     </svg>
     rss
    </a>
    ,{" "}
    {/* {
              data.filter((tag) => (tag.fieldValue === "eng" || tag.fieldValue === "de")).map(tag => (

                  // <a href={`tags/${tag.fieldValue}`}>{tag.fieldValue} {`(${tag.totalCount})`}</a>
                  // <Link to={`tags/${tag.fieldValue}`} >
                  //     {tag.fieldValue} {`(${tag.totalCount})`}
                  // </Link>
              ))
          } */}
   </div>
   {/* <iframe width="560" height="315" src="https://www.youtube.com/embed/4JYaGylXEMc" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe> */}
   <div>
    {postList.map(({ node }, i) => {
     return <PreviewPost node={node} i={i} key={node.fields.slug} />
    })}
   </div>
  </Layout>
 )
}

export default IndexPage

export const pageQuery = graphql`
 query {
  site {
   siteMetadata {
    siteUrl
   }
  }
  posts: allMarkdownRemark(
   sort: { order: DESC, fields: [frontmatter___date] }
   filter: {
    fileAbsolutePath: { regex: "/content/" }
    frontmatter: {
     show: { ne: "no" }
     tags: { in: ["eng", "de"] }
    }
   }
  ) {
   edges {
    node {
     fields {
      slug
     }
     excerpt(pruneLength: 250)
     frontmatter {
      date(formatString: "Do MMMM YYYY")
      title
      image {
       childImageSharp {
        resize(width: 1000, height: 420) {
         src
        }
       }
      }
      show
      tags
     }
    }
   }
  }
  tags: allMarkdownRemark(limit: 2000) {
   group(field: frontmatter___tags) {
    fieldValue
    totalCount
   }
  }
 }
`
