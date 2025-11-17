import React, { Component } from "react";
import * as d3 from "d3";

class InteractiveStreamGraph extends Component {
    componentDidUpdate(){
    const chartData = this.props.csvData;
    console.log("Rendering chart with data:", chartData);
    // Don't render if data is empty
    if (!chartData || chartData.length === 0) {
        return;
    }
    
    const llmModels = ["LLaMA-3.1", "Claude", "PaLM-2", "Gemini", "GPT-4"];
    
    const colors = { 
      "GPT-4": "#e41a1c", 
      "Gemini": "#377eb8", 
      "PaLM-2": "#4daf4a", 
      "Claude": "#984ea3", 
      "LLaMA-3.1": "#ff7f00" 
    };

    const svg = d3.select(".svg_parent")
      .attr("width", 600)
      .attr("height", 500);

    let g = svg.selectAll(".main-group")
      .data([null])
      .join("g")
      .attr("class", "main-group")
      .attr("transform", "translate(60, 20)");

    const stackData = chartData.map(d => ({
      date: d.Date,
      "GPT-4": +d["GPT-4"],
      "Gemini": +d["Gemini"],
      "PaLM-2": +d["PaLM-2"],
      "Claude": +d["Claude"],
      "LLaMA-3.1": +d["LLaMA-3.1"]
    }));

    const series = d3.stack()
      .keys(llmModels)
      .offset(d3.stackOffsetWiggle)
      .order(d3.stackOrderReverse)
      (stackData);

    const xScale = d3.scaleTime()
      .domain([stackData[0].date, stackData[stackData.length - 1].date])
      .range([0, 390]);

    const yScale = d3.scaleLinear()
      .domain([
        d3.min(series, s => d3.min(s, d => d[0])),
        d3.max(series, s => d3.max(s, d => d[1]))
      ])
      .range([440, 0]);

    const area = d3.area()
      .x(d => xScale(d.data.date))
      .y0(d => yScale(d[0]))
      .y1(d => yScale(d[1]))
      .curve(d3.curveBasis);

    const tooltip = d3.select("body").selectAll(".tooltip")
      .data([null])
      .join("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "white")
      .style("border", "1px solid #ddd")
      .style("padding", "10px")
      .style("border-radius", "5px")
      .style("box-shadow", "0 2px 4px rgba(0,0,0,0.2)")

    g.selectAll(".layer")
      .data(series)
      .join("path")
      .attr("class", "layer")
      .attr("d", area)
      .attr("fill", d => colors[d.key])
      .attr("opacity", 0.8)
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this).attr("opacity", 1);
        
        tooltip.style("visibility", "visible");
        
        const modelData = chartData.map(item => ({
          date: item.Date,
          value: +item[d.key]
        }));

        tooltip.html("");

        const tooltipSvg = tooltip.append("svg")
          .attr("width", 250)
          .attr("height", 150);

        const tooltipG = tooltipSvg.append("g")
          .attr("transform", "translate(40, 20)");

        const xBarScale = d3.scaleBand()
          .domain(modelData.map((d, i) => i))
          .range([0, 200])
          .padding(0.2);

        const yBarScale = d3.scaleLinear()
          .domain([0, d3.max(modelData, d => d.value)])
          .range([100, 0]);

        tooltipG.selectAll(".bar")
          .data(modelData)
          .join("rect")
          .attr("class", "bar")
          .attr("x", (d, i) => xBarScale(i))
          .attr("y", d => yBarScale(d.value))
          .attr("width", xBarScale.bandwidth())
          .attr("height", d => 100 - yBarScale(d.value))
          .attr("fill", colors[d.key]);

        const xAxis = d3.axisBottom(xBarScale)
          .tickFormat((d, i) => {
            const date = modelData[i].date;
            return d3.timeFormat("%b")(date);
          });

        tooltipG.append("g")
          .attr("transform", "translate(0, 100)")
          .call(xAxis)
          .selectAll("text")
          .style("font-size", "8px");

        const yAxis = d3.axisLeft(yBarScale)
          .ticks(5);

        tooltipG.append("g")
          .call(yAxis)
          .selectAll("text")
          .style("font-size", "8px");
      })
      .on("mousemove", function(event) {
        tooltip
          .style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 10) + "px");
      })
      .on("mouseout", function() {
        d3.select(this).attr("opacity", 0.8);
        tooltip.style("visibility", "hidden");
      });

    const xAxis = d3.axisBottom(xScale)
      .tickFormat(d3.timeFormat("%b"));

    g.selectAll(".x-axis")
      .data([null])
      .join("g")
      .attr("class", "x-axis")
      .attr("transform", "translate(0, 440)")
      .call(xAxis);

    const legend = svg.selectAll(".legend")
      .data([null])
      .join("g")
      .attr("class", "legend")
      .attr("transform", "translate(470, 20)");

    legend.selectAll(".legend-item")
      .data(llmModels)
      .join("g")
      .attr("class", "legend-item")
      .attr("transform", (d, i) => `translate(0, ${i * 25})`)
      .each(function(model) {
        const item = d3.select(this);
        
        item.selectAll("rect")
          .data([model])
          .join("rect")
          .attr("width", 18)
          .attr("height", 18)
          .attr("fill", colors[model]);

        item.selectAll("text")
          .data([model])
          .join("text")
          .attr("x", 25)
          .attr("y", 13)
          .style("font-size", "12px")
          .text(model);
      });

  }

  render() {
    return (
      <svg style={{ width: 600, height: 500 }} className="svg_parent">
        
      </svg>
    );
  }
}

export default InteractiveStreamGraph;
